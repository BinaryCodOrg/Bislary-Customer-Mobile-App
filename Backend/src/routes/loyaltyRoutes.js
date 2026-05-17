const express = require("express");

const {
  getSummaryHandler,
  getTransactionsHandler,
  scanHandler,
} = require("../controllers/loyaltyController");

const loyaltyRouter = express.Router();

loyaltyRouter.get("/summary", getSummaryHandler);
loyaltyRouter.get("/transactions", getTransactionsHandler);
loyaltyRouter.post("/scan", scanHandler);

module.exports = {
  loyaltyRouter,
};
