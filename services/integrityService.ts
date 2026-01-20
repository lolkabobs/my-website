// A salt to make hash generation unique to this app. 
// In a real scenario, this would be more complex or fetched from a server, 
// but for client-side protection, this prevents simple modification.
const SECRET_SALT = "BiblioHistory_v1_Secured_992834";

// Simple DJB2 hash function adapted for string signing
const generateHash = (str: string): string => {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash) + str.charCodeAt(i); /* hash * 33 + c */
  }
  return (hash >>> 0).toString(16);
};

export const IntegrityService = {
  /**
   * Encodes and signs data to prevent tampering in LocalStorage.
   */
  seal: (data: any): string => {
    try {
      const json = JSON.stringify(data);
      const signature = generateHash(json + SECRET_SALT);
      // Base64 encode the container to make it not human-readable at a glance
      const container = JSON.stringify({ p: json, s: signature });
      return btoa(container);
    } catch (e) {
      console.error("Security seal failed", e);
      return "";
    }
  },

  /**
   * Decodes and verifies data integrity. Returns null if tampered.
   */
  unseal: <T>(sealedData: string): T | null => {
    try {
      const containerStr = atob(sealedData);
      const container = JSON.parse(containerStr);
      
      if (!container.p || !container.s) return null;

      const currentSignature = generateHash(container.p + SECRET_SALT);
      
      if (currentSignature !== container.s) {
        console.warn("Security Alert: Data tampering detected.");
        return null;
      }

      return JSON.parse(container.p) as T;
    } catch (e) {
      console.warn("Security Alert: Data corruption.", e);
      return null;
    }
  },

  /**
   * Checks if the application is running in a permitted environment.
   * Blocks 'file://' protocol often used in pirated/unpacked APK wrappers.
   */
  checkEnvironment: (): boolean => {
    // Allow localhost, https, and http (for dev). 
    // Block 'file:' which indicates local filesystem execution (common in pirated asset dumps).
    const protocol = window.location.protocol;
    if (protocol === 'file:') {
        return false;
    }
    return true;
  }
};
