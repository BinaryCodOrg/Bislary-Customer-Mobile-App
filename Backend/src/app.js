const cors = require("cors");
const express = require("express");
const morgan = require("morgan");

const { errorHandler, notFoundHandler } = require("./middlewares/errorHandler");
const { apiRouter } = require("./routes");

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.get("/api/health", (req, res) => {
  console.log("Health Chala ba ");
  res.json({
    success: true,
    message: "Backend is healthy",
  });
});

app.use("/api", apiRouter);
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = {
  app,
};
