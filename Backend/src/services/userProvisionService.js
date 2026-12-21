const { LoyaltyWallet } = require("../models/LoyaltyWallet");
const { User } = require("../models/User");

function buildDefaultProfile(phone) {
  const lastDigits = phone.replace(/\D/g, "").slice(-4) || "0000";

  return {
    name: `Customer ${lastDigits}`,
    address: "Home, Sector 14",
    avatarInitials: "CU",
    referralCode: `CUS${lastDigits}`,
    tier: "Silver",
    nextTier: "Gold",
  };
}

async function ensureUser(email, phone, defaults = {}) {
  let user = await User.findOne({
    $or: [{ email }, { phone }],
  });

  if (!user) {
    const profile = {
      ...buildDefaultProfile(phone),
      ...defaults,
      phone,
      referralCode:
        defaults.referralCode ||
        `REF${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    };

    user = await User.create(profile);
  }

  await LoyaltyWallet.findOneAndUpdate(
    { userId: user._id },
    {
      $setOnInsert: {
        userId: user._id,
        pointsBalance: 0,
        nextTierPoints: 500,
        monthlyEarned: 0,
        scanBonus: 15,
      },
    },
    { upsert: true, returnDocument: "after" },
  );

  return user;
}

async function userUpdate(
  userId,
  name,
  address,
  deliverySociety,
  addressLine,
  latitude,
  longitude,
) {
  try {
    const pinUpdate =
      latitude != null && longitude != null
        ? {
            deliveryPin: {
              latitude,
              longitude,
              setAt: new Date(),
            },
          }
        : { deliveryPin: null };

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        $set: {
          name,
          address,
          deliverySociety,
          addressLine,
          latitude: latitude ?? null,
          longitude: longitude ?? null,
          ...pinUpdate,
          isDeliveryProfileComplete: true,
        },
      },
      {
        new: true,
        runValidators: false,
      },
    );

    if (!updatedUser) {
      return {
        success: false,
        message: "User not found",
      };
    }

    return {
      success: true,
      message: "User updated successfully",
      user: updatedUser,
    };
  } catch (error) {
    console.error("Error updating user:", error);
    throw error;
  }
}

module.exports = {
  ensureUser,
  userUpdate,
};
