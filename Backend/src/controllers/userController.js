const { asyncHandler } = require("../utils/asyncHandler");
const { formatProfile } = require("../utils/formatters");

const getMeHandler = asyncHandler(async (req, res) => {
  res.json(formatProfile(req.user));
});

module.exports = {
  getMeHandler,
};
