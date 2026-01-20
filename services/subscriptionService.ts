import { UserSubscription, SubscriptionStatus } from "../types";
import { IntegrityService } from "./integrityService";

const STORAGE_KEY = 'biblio_secure_sub_v1';
const TRIAL_DURATION_MS = 3 * 60 * 60 * 1000; // 3 hours

export const getSubscription = (): UserSubscription => {
  const stored = localStorage.getItem(STORAGE_KEY);
  
  if (stored) {
    // Attempt to verify integrity
    const sub = IntegrityService.unseal<UserSubscription>(stored);
    
    // If signature matches and data is valid
    if (sub) {
        // Check if trial expired naturally
        if (sub.status === 'trial') {
          const now = Date.now();
          const timeLeft = (sub.trialStartDate + TRIAL_DURATION_MS) - now;
          if (timeLeft <= 0) {
            const expiredSub: UserSubscription = { ...sub, status: 'expired', isPremium: false };
            saveSubscription(expiredSub);
            return expiredSub;
          }
        }
        return sub;
    } else {
        // Tampering detected! Reset user to expired/free tier immediately.
        // We do not give them a new trial if they tried to hack it.
        const penaltySub: UserSubscription = {
            status: 'expired',
            trialStartDate: 0,
            isPremium: false
        };
        saveSubscription(penaltySub);
        return penaltySub;
    }
  }

  // Initialize new user with Trial
  const newSub: UserSubscription = {
    status: 'trial',
    trialStartDate: Date.now(),
    isPremium: true // Trial acts as premium
  };
  saveSubscription(newSub);
  return newSub;
};

export const saveSubscription = (sub: UserSubscription) => {
  // Encrypt/Sign before saving
  const sealed = IntegrityService.seal(sub);
  if (sealed) {
      localStorage.setItem(STORAGE_KEY, sealed);
  }
};

export const activatePremium = (): UserSubscription => {
  const sub: UserSubscription = {
    status: 'active',
    trialStartDate: 0, // Not relevant anymore
    isPremium: true
  };
  saveSubscription(sub);
  return sub;
};

export const getTrialTimeLeft = (): string | null => {
  const sub = getSubscription();
  if (sub.status !== 'trial') return null;

  const now = Date.now();
  const endTime = sub.trialStartDate + TRIAL_DURATION_MS;
  const diff = endTime - now;

  if (diff <= 0) return "00:00:00";

  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);

  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
};
