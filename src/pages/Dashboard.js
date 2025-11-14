import React, { useState, useEffect } from "react";
import axios from "axios";

export default function Dashboard() {
  const [company, setCompany] = useState("");
  const [symbol, setSymbol] = useState("");
  const [quantity, setQuantity] = useState("");
  const [buyPrice, setBuyPrice] = useState("");
  const [portfolio, setPortfolio] = useState([]);
  const [totalRealized, setTotalRealized] = useState(0);
  const [lastUpdated, setLastUpdated] = useState(null);

  const API_KEY = "d49cu69r01qshn3lmrj0d49cu69r01qshn3lmrjg";

  async function fetchCurrentPrice(symbol) {
    try {
      const res = await axios.get(
        `https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${API_KEY}`
      );
      if (!res.data.c || res.data.c === 0) throw new Error("Invalid data");
      return res.data.c;
    } catch (err) {
      console.error("Error fetching price for", symbol, err);
      return null;
    }
  }

  async function handleAdd(e) {
    e.preventDefault();
    const price = await fetchCurrentPrice(symbol.toUpperCase());
    if (!price) return alert("Invalid symbol or no live data available");

    const profitLoss = ((price - buyPrice) * quantity).toFixed(2);
    const newStock = {
      company,
      symbol: symbol.toUpperCase(),
      quantity: parseInt(quantity),
      buyPrice: parseFloat(buyPrice),
      currentPrice: price,
      profitLoss: profitLoss,
    };

    setPortfolio((prev) => [...prev, newStock]);
    setCompany("");
    setSymbol("");
    setQuantity("");
    setBuyPrice("");
  }

  useEffect(() => {
    const refresh = async () => {
      const updated = await Promise.all(
        portfolio.map(async (stock) => {
          const price = await fetchCurrentPrice(stock.symbol);
          if (!price) return stock;
          const profitLoss = ((price - stock.buyPrice) * stock.quantity).toFixed(2);
          return { ...stock, currentPrice: price, profitLoss };
        })
      );
      setPortfolio(updated);
      setLastUpdated(new Date().toLocaleTimeString());
    };

    if (portfolio.length > 0) {
      const interval = setInterval(refresh, 1000); // every 1 sec
      return () => clearInterval(interval);
    }
  }, [portfolio]);

  const netPL = portfolio.reduce((acc, s) => acc + parseFloat(s.profitLoss), 0);

  const handleSell = (index) => {
    const soldStock = portfolio[index];
    setTotalRealized((prev) => prev + parseFloat(soldStock.profitLoss));
    setPortfolio((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div
      style={{
        fontFamily: "Segoe UI, sans-serif",
        backgroundColor: "#f4f6f9",
        minHeight: "100vh",
      }}
    >

      <header
        style={{
          background: "linear-gradient(90deg, #003366, #004080)",
          color: "white",
          padding: "15px 40px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <h2 style={{ margin: 0 }}>📊 InvestTrack</h2>
        <nav>
          <a href="/" style={{ color: "white", textDecoration: "none", marginLeft: 20 }}>
            Home
          </a>
          <a href="/dashboard" style={{ color: "white", textDecoration: "none", marginLeft: 20 }}>
            Dashboard
          </a>
        </nav>
      </header>

      {/* Main Section */}
      <main style={{ padding: 30 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 30,
            flexWrap: "wrap",
          }}
        >

          <div
            style={{
              background: "white",
              borderRadius: 10,
              boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
              padding: 25,
              flex: 1,
              minWidth: 340,
            }}
          >
            <h3 style={{ color: "#003366" }}>Add Stock</h3>
            <form onSubmit={handleAdd}>
              <input
                type="text"
                placeholder="Company Name"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                required
                style={{
                  width: "100%",
                  padding: 10,
                  margin: "8px 0",
                  borderRadius: 6,
                  border: "1px solid #ccc",
                }}
              />
              <input
                type="text"
                placeholder="Symbol (e.g., AAPL)"
                value={symbol}
                onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                required
                style={{
                  width: "100%",
                  padding: 10,
                  margin: "8px 0",
                  borderRadius: 6,
                  border: "1px solid #ccc",
                }}
              />
              <input
                type="number"
                placeholder="Quantity"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
                style={{
                  width: "100%",
                  padding: 10,
                  margin: "8px 0",
                  borderRadius: 6,
                  border: "1px solid #ccc",
                }}
              />
              <input
                type="number"
                placeholder="Buy Price (₹)"
                value={buyPrice}
                onChange={(e) => setBuyPrice(e.target.value)}
                required
                style={{
                  width: "100%",
                  padding: 10,
                  margin: "8px 0",
                  borderRadius: 6,
                  border: "1px solid #ccc",
                }}
              />
              <button
                type="submit"
                style={{
                  backgroundColor: "#003366",
                  color: "white",
                  border: "none",
                  padding: 10,
                  width: "100%",
                  borderRadius: 6,
                  cursor: "pointer",
                }}
              >
                + Add to Portfolio
              </button>
            </form>
          </div>

          <div
            style={{
              background: "white",
              borderRadius: 10,
              boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
              padding: 25,
              flex: 1,
              minWidth: 340,
            }}
          >
            <h3 style={{ color: "#003366" }}>Your Portfolio</h3>

            {/* Timestamp Display */}
            {lastUpdated && (
              <p style={{ fontSize: "0.9rem", color: "#555" }}>
                ⏱ Last Updated: <b>{lastUpdated}</b>
              </p>
            )}

            <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 10 }}>
              <thead>
                <tr>
                  <th style={{ background: "#003366", color: "white", padding: 10 }}>Company</th>
                  <th style={{ background: "#003366", color: "white", padding: 10 }}>Symbol</th>
                  <th style={{ background: "#003366", color: "white", padding: 10 }}>Qty</th>
                  <th style={{ background: "#003366", color: "white", padding: 10 }}>Buy Price</th>
                  <th style={{ background: "#003366", color: "white", padding: 10 }}>Current Price</th>
                  <th style={{ background: "#003366", color: "white", padding: 10 }}>Profit/Loss</th>
                  <th style={{ background: "#003366", color: "white", padding: 10 }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {portfolio.map((s, i) => (
                  <tr key={i}>
                    <td style={{ padding: 10, borderBottom: "1px solid #ddd" }}>{s.company}</td>
                    <td style={{ padding: 10, borderBottom: "1px solid #ddd" }}>{s.symbol}</td>
                    <td style={{ padding: 10, borderBottom: "1px solid #ddd" }}>{s.quantity}</td>
                    <td style={{ padding: 10, borderBottom: "1px solid #ddd" }}>₹{s.buyPrice.toFixed(2)}</td>
                    <td style={{ padding: 10, borderBottom: "1px solid #ddd" }}>₹{s.currentPrice.toFixed(2)}</td>
                    <td
                      style={{
                        padding: 10,
                        borderBottom: "1px solid #ddd",
                        color: s.profitLoss >= 0 ? "green" : "red",
                        fontWeight: 600,
                      }}
                    >
                      {s.profitLoss >= 0 ? "+" : ""}
                      ₹{s.profitLoss}
                    </td>
                    <td style={{ padding: 10, borderBottom: "1px solid #ddd" }}>
                      <button
                        onClick={() => handleSell(i)}
                        style={{
                          backgroundColor: "#0050a0",
                          color: "white",
                          border: "none",
                          borderRadius: 6,
                          padding: "6px 10px",
                          cursor: "pointer",
                        }}
                      >
                        💰 Sell
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div
          style={{
            background: "white",
            borderRadius: 10,
            boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
            padding: 20,
            marginTop: 20,
            textAlign: "center",
          }}
        >
          <h3 style={{ color: "#003366" }}>
            Net Profit/Loss:{" "}
            <span style={{ color: netPL >= 0 ? "green" : "red", fontWeight: 600 }}>
              ₹{netPL.toFixed(2)}
            </span>
          </h3>
          <h3 style={{ color: "#003366" }}>
            Total Realized Profit:{" "}
            <span style={{ color: totalRealized >= 0 ? "green" : "red", fontWeight: 600 }}>
              ₹{totalRealized.toFixed(2)}
            </span>
          </h3>
        </div>
      </main>

      {/* Footer */}
      <footer
        style={{
          textAlign: "center",
          padding: 15,
          color: "#555",
          fontSize: "0.9rem",
          marginTop: 30,
        }}
      >
        ©️ 2025 InvestTrack · Live API-Integrated Portfolio Tracker
      </footer>
    </div>
  );
}
