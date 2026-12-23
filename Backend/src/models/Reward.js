const mongoose = require("mongoose");

const rewardSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    subtitle: {
      type: String,
      required: true,
    },
    pointsCost: {
      type: Number,
      required: true,
    },
    icon: {
      type: String,
      required: true,
    },
    accent: {
      type: String,
      required: true,
    },
    active: {
      type: Boolean,
      default: true,
    },
    slug: {
      type: String,
      unique: true,
      sparse: true,
    },
  },
  {
    timestamps: true,
  },
);

const Reward = mongoose.model("Reward", rewardSchema);

module.exports = {
  Reward,
};
