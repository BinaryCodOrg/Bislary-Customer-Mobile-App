import { atom } from 'jotai';

export const authAtom = atom({
  isHydrated: false,
  isAuthenticated: false,
  token: '',
  refreshToken: '',
  pendingPhone: '',
});

export const themeModeAtom = atom('system');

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
