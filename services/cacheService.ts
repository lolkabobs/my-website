// Simple in-memory fallback if LocalStorage is full or unavailable
const memoryCache = new Map<string, any>();

export const CacheService = {
  get: <T>(key: string): T | null => {
    try {
      const item = localStorage.getItem(key);
      if (item) {
        return JSON.parse(item) as T;
      }
    } catch (e) {
      console.warn('LocalStorage access failed, checking memory cache', e);
    }
    return memoryCache.get(key) || null;
  },

  set: (key: string, value: any): void => {
    // Save to memory always
    memoryCache.set(key, value);
    
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.warn('LocalStorage quota exceeded or unavailable. Data cached in memory only.', e);
      // Optional: Clear old cache items strategy could go here
    }
  },

  has: (key: string): boolean => {
    return memoryCache.has(key) || !!localStorage.getItem(key);
  }
};
