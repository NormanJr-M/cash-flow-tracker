const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

const PORT = 3000;

let transactions = [];
let nextTransactionId = 1;

app.get("/", (req, res) => {
  res.json({
    message: "Cash Flow Tracker API is running!",
  });
});

app.get("/health", (req, res) => {
  res.json({
    status: "OK",
    message: "API is healthy",
  });
});

app.get("/transactions", (req, res) => {
  res.json(transactions);
});

app.delete("/transactions/:id", (req, res) => {
  const id = Number(req.params.id);

  const transactionIndex = transactions.findIndex(
    (transaction) => transaction.id === id,
  );

  if (transactionIndex === -1) {
    return res.status(404).json({
      error: "Transaction not found.",
    });
  }

  const deletedTransaction = transactions.splice(transactionIndex, 1)[0];

  res.json({
    message: "Transaction deleted successfully.",
    transaction: deletedTransaction,
  });
});

app.put("/transactions/:id", (req, res) => {
  const id = Number(req.params.id);

  const transaction = transactions.find((transaction) => transaction.id === id);

  if (!transaction) {
    return res.status(404).json({
      error: "Transaction not found.",
    });
  }

  const { type, amount, category, date, notes } = req.body;

  if (!["income", "expense"].includes(type)) {
    return res.status(400).json({
      error: "Type must be income or expense.",
    });
  }

  if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
    return res.status(400).json({
      error: "Amount must be a positive number.",
    });
  }

  if (typeof category !== "string" || category.trim() === "") {
    return res.status(400).json({
      error: "Category is required.",
    });
  }

  transaction.type = type;
  transaction.amount = amount;
  transaction.category = category.trim();
  transaction.date = date || transaction.date;
  transaction.notes = typeof notes === "string" ? notes.trim() : "";

  res.json({
    message: "Transaction updated successfully.",
    transaction,
  });
});

app.post("/transactions", (req, res) => {
  const { type, amount, category, date, notes } = req.body;

  if (!["income", "expense"].includes(type)) {
    return res.status(400).json({
      error: "Type must be income or expense.",
    });
  }

  if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
    return res.status(400).json({
      error: "Amount must be a positive number.",
    });
  }

  if (typeof category !== "string" || category.trim() === "") {
    return res.status(400).json({
      error: "Category is required.",
    });
  }

  const transaction = {
    id: nextTransactionId++,
    type,
    amount,
    category: category.trim(),
    date: date || new Date().toISOString().slice(0, 10),
    notes: typeof notes === "string" ? notes.trim() : "",
  };

  transactions.push(transaction);

  res.status(201).json(transaction);
});

app.post("/test", (req, res) => {
  res.json({
    message: "JSON received successfully!",
    receivedData: req.body,
  });
});

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
