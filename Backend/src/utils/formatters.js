function formatDate(dateValue) {
  const date = new Date(dateValue);
  const formatter = new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

  return formatter.format(date).replace(",", " •");
}

function formatRelativeTime(dateValue) {
  const date = new Date(dateValue);
  const diffMs = Date.now() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

  if (diffHours < 1) {
    return "Just now";
  }

  if (diffHours < 24) {
    return `${diffHours}h ago`;
  }

  if (diffHours < 48) {
    return "Yesterday";
  }

  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

function formatProfile(user) {
  return {
    // id: user._id.toString(),
    name: user.name,
    phone: user.phone,
    email: user.email,
    referralCode: user.referralCode,
    address: user.address,
    avatarInitials: user.avatarInitials,
    tier: user.tier,
    nextTier: user.nextTier,
  };
}

function formatLoyalty(wallet) {
  return {
    pointsBalance: wallet.pointsBalance,
    nextTierPoints: wallet.nextTierPoints,
    monthlyEarned: wallet.monthlyEarned,
    scanBonus: wallet.scanBonus,
  };
}

function formatReward(reward) {
  return {
    // id: reward._id.toString(),
    title: reward.title,
    subtitle: reward.subtitle,
    pointsCost: reward.pointsCost,
    icon: reward.icon,
    accent: reward.accent,
  };
}

function formatTransaction(transaction) {
  return {
    // id: transaction._id.toString(),
    title: transaction.title,
    date: formatDate(transaction.createdAt),
    points: transaction.points,
    quantity: transaction.quantity,
    status: transaction.status,
  };
}

function formatNotification(notification) {
  return {
    // id: notification._id.toString(),
    title: notification.title,
    body: notification.body,
    time: formatRelativeTime(notification.createdAt),
    read: notification.read,
  };
}

function formatBottleOrder(order) {
  return {
    // id: order._id.toString(),
    productType: order.productType,
    quantity: order.quantity,
    address: order.addressSnapshot,
    status: order.status,
    eta: order.etaLabel,
    date: formatDate(order.createdAt),
  };
}

module.exports = {
  formatProfile,
  formatLoyalty,
  formatReward,
  formatTransaction,
  formatNotification,
  formatBottleOrder,
};
