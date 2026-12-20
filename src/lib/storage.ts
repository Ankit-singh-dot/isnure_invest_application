import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const INVESTOR_ID_KEY = 'insure_invest_investor_id';
const ONBOARDING_PAN_KEY = 'insure_invest_investor_pan';

async function getItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    try {
      return typeof window !== 'undefined' ? window.localStorage.getItem(key) : null;
    } catch {
      return null;
    }
  }
  return SecureStore.getItemAsync(key);
}

async function setItem(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, value);
      }
    } catch {
      // Ignore storage quota / privacy mode failures
    }
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

async function deleteItem(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(key);
      }
    } catch {
      // ignore
    }
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

export async function saveInvestorSession(investorId: string, maskedPan: string): Promise<void> {
  await Promise.all([
    setItem(INVESTOR_ID_KEY, investorId),
    setItem(ONBOARDING_PAN_KEY, maskedPan),
  ]);
}

export async function getInvestorSession(): Promise<{
  investorId: string | null;
  maskedPan: string | null;
}> {
  const [investorId, maskedPan] = await Promise.all([
    getItem(INVESTOR_ID_KEY),
    getItem(ONBOARDING_PAN_KEY),
  ]);
  return { investorId, maskedPan };
}

export async function clearInvestorSession(): Promise<void> {
  await Promise.all([deleteItem(INVESTOR_ID_KEY), deleteItem(ONBOARDING_PAN_KEY)]);
}
