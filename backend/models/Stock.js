const mongoose = require("mongoose");

const stockSchema = new mongoose.Schema({
  company: { type: String, required: true },
  symbol: { type: String, required: true },
  quantity: { type: Number, required: true },
  buyPrice: { type: Number, required: true },
  currentPrice: { type: Number, default: 0 },
  lastUpdated: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Stock", stockSchema);
