const {
  FREE_REFILL_POINTS_COST,
  FREE_REFILL_REWARD_SLUG,
} = require("../constants/rewards");
const { Reward } = require("../models/Reward");

async function ensureFreeRefillReward() {
  await Reward.findOneAndUpdate(
    { slug: FREE_REFILL_REWARD_SLUG },
    {
      slug: FREE_REFILL_REWARD_SLUG,
      title: "1 Free 19L Refill",
      subtitle: "Redeem when you have 500 points",
      pointsCost: FREE_REFILL_POINTS_COST,
      icon: "water-sync",
      accent: "#ECEEFF",
      active: true,
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );

  await Reward.updateMany(
    { slug: { $ne: FREE_REFILL_REWARD_SLUG } },
    { $set: { active: false } },
  );
}

module.exports = {
  ensureFreeRefillReward,
};