export const mockProfile = {
  id: 'usr_001',
  name: 'Amit Kumar',
  phone: '+91 98765 43210',
  referralCode: 'AMIT50',
  address: 'Home, Sector 14',
  avatarInitials: 'AK',
  tier: 'Silver',
  nextTier: 'Gold',
};

export const mockRewards = [
  {
    id: 'reward_1',
    title: 'Free 19L Refill',
    subtitle: 'Perfect for weekly refill customers',
    pointsCost: 100,
    icon: 'water-outline',
    accent: '#ECEEFF',
  },
  {
    id: 'reward_2',
    title: 'Rs50 Discount',
    subtitle: 'Apply on your next monthly order',
    pointsCost: 150,
    icon: 'ticket-percent-outline',
    accent: '#EBFFF1',
  },
  {
    id: 'reward_3',
    title: '1 Bottle Free',
    subtitle: 'Unlock a complimentary bottle reward',
    pointsCost: 200,
    icon: 'cup-water',
    accent: '#FFF3EA',
  },
];

export const mockTransactions = [
  {
    id: 'txn_1',
    title: '19L Bottle Purchase',
    date: '12 May, 2024 • 10:30 AM',
    points: 10,
    quantity: 1,
    status: 'earned',
  },
  {
    id: 'txn_2',
    title: 'Refer a Friend Bonus',
    date: '10 May, 2024 • 06:10 PM',
    points: 50,
    status: 'earned',
  },
  {
    id: 'txn_3',
    title: 'Discount Redemption',
    date: '05 May, 2024 • 01:15 PM',
    points: -150,
    status: 'redeemed',
  },
];

export const mockNotifications = [
  {
    id: 'note_1',
    title: 'You earned 10 points',
    body: 'Points have been added for your last 19L refill purchase.',
    time: '2h ago',
    read: false,
  },
  {
    id: 'note_2',
    title: 'New reward unlocked',
    body: 'You are now eligible to redeem a free 19L refill reward.',
    time: 'Yesterday',
    read: true,
  },
];

export const mockLoyalty = {
  pointsBalance: 320,
  nextTierPoints: 500,
  monthlyEarned: 80,
  scanBonus: 15,
};
