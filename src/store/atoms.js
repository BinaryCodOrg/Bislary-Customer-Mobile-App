import AsyncStorage from '@react-native-async-storage/async-storage';
import { atom } from 'jotai';
import { atomWithStorage, createJSONStorage } from 'jotai/utils';

const themeStorage = createJSONStorage(() => AsyncStorage);

export const authAtom = atom({
  isHydrated: false,
  isAuthenticated: false,
  token: '',
  refreshToken: '',
  pendingPhone: '',
});

export const themeModeAtom = atomWithStorage(
  'hydralink-theme-mode',
  'system',
  themeStorage,
);

export const profileAtom = atom(null);

export const loyaltyAtom = atom({
  pointsBalance: 0,
  nextTierPoints: 500,
  monthlyEarned: 0,
  scanBonus: 0,
});

export const rewardsAtom = atom([]);

export const transactionsAtom = atom([]);

export const notificationsAtom = atom([]);

export const recentOrdersAtom = atom([]);
