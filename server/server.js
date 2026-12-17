const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

const PORT = 3000;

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

app.post("/test", (req, res) => {
  res.json({
    message: "JSON received successfully!",
    receivedData: req.body,
  });
});

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
