const router = require("express").Router();
const axios = require("axios");
const Stock = require("../models/Stock");

// -------- Helper: Fetch live stock price -------- //
async function getPrice(symbol) {
  try {
    const res = await axios.get(
      `https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${process.env.FINNHUB_API_KEY}`
    );

    const price = Number(res.data.c);
    if (!price || isNaN(price)) return 0; // fallback
    return price;
  } catch (err) {
    console.error("Error fetching price for", symbol, err.message);
    return 0;
  }
}

// -------- POST: Add or Update stock in portfolio -------- //
router.post("/", async (req, res) => {
  const { company, symbol, quantity, buyPrice } = req.body;

  if (!company || !symbol || !quantity || !buyPrice) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  try {
    const price = await getPrice(symbol);

    // Check if stock already exists in portfolio
    let existing = await Stock.findOne({ symbol });

    if (existing) {
      // Update quantity and average buy price
      const totalQty = existing.quantity + Number(quantity);
      const totalCost = (existing.quantity * existing.buyPrice) + (quantity * buyPrice);
      const newAvgPrice = totalCost / totalQty;

      existing.quantity = totalQty;
      existing.buyPrice = newAvgPrice;
      existing.currentPrice = price;
      existing.lastUpdated = new Date();

      await existing.save();
      console.log("🔄 Updated existing stock:", existing.company);

      return res.json({ message: "Stock updated successfully", stock: existing });
    }

    // Add new stock
    const stock = await Stock.create({
      company,
      symbol,
      quantity,
      buyPrice,
      currentPrice: price,
      lastUpdated: new Date()
    });

    console.log("✅ New stock added:", stock.company);
    res.json({ message: "Stock added successfully", stock });

  } catch (err) {
    console.error("Error adding/updating stock:", err);
    res.status(500).json({ message: "Error adding/updating stock" });
  }
});

// -------- GET: Fetch all stocks and refresh prices -------- //
router.get("/", async (req, res) => {
  try {
    const stocks = await Stock.find();

    const updated = await Promise.all(
      stocks.map(async (s) => {
        const price = await getPrice(s.symbol);
        s.currentPrice = price;
        s.lastUpdated = new Date();
        await s.save();
        return s;
      })
    );

    res.json(updated);
  } catch (err) {
    console.error("Error fetching stocks:", err);
    res.status(500).json({ message: "Error fetching stocks" });
  }
});

// -------- DELETE: Sell (remove) a stock -------- //
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Stock.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Stock not found" });
    }
    console.log("🗑️ Stock sold:", deleted.company);
    res.json({ message: "Stock sold successfully", deleted });
  } catch (err) {
    console.error("Error deleting stock:", err);
    res.status(500).json({ message: "Error deleting stock" });
  }
});

module.exports = router;
