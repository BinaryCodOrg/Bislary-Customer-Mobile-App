const mongoose = require("mongoose");

const shopExpenseSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    recordedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
    },
  },
  { timestamps: true, collection: "ShopExpenses" },
);

const ShopExpense = mongoose.model("ShopExpense", shopExpenseSchema);

module.exports = {
  ShopExpense,
};