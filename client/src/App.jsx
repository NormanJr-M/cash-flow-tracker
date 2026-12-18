import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [transactions, setTransactions] = useState([]);
  const [status, setStatus] = useState("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [type, setType] = useState("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState("");
  const [formMessage, setFormMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [filterType, setFilterType] = useState("all");
  const [filterCategory, setFilterCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedMonth, setSelectedMonth] = useState(
    new Date().toISOString().slice(0, 7),
  );
  const monthlyTransactions = transactions.filter((transaction) =>
    transaction.date.startsWith(selectedMonth),
  );
  const filteredTransactions = transactions.filter((transaction) => {
    const matchesType = filterType === "all" || transaction.type === filterType;

    const matchesCategory =
      filterCategory === "all" ||
      transaction.category.toLowerCase() === filterCategory.toLowerCase();

    const search = searchTerm.trim().toLowerCase();

    const matchesSearch =
      transaction.category.toLowerCase().includes(search) ||
      (transaction.notes || "").toLowerCase().includes(search);

    return matchesType && matchesCategory && matchesSearch;
  });

  const totalIncome = monthlyTransactions
    .filter((transaction) => transaction.type === "income")
    .reduce((total, transaction) => total + transaction.amount, 0);

  const totalExpenses = monthlyTransactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((total, transaction) => total + transaction.amount, 0);

  const netBalance = totalIncome - totalExpenses;

  const expensesByCategory = monthlyTransactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((totals, transaction) => {
      const categoryName = transaction.category.trim();

      totals[categoryName] = (totals[categoryName] || 0) + transaction.amount;

      return totals;
    }, {});

  const topSpendingCategory =
    Object.entries(expensesByCategory).sort((a, b) => b[1] - a[1])[0]?.[0] ||
    "None";

  useEffect(() => {
    fetch("http://localhost:3000/transactions")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to load transactions.");
        }

        return response.json();
      })
      .then((data) => {
        setTransactions(data);
        setStatus("connected");
      })
      .catch(() => {
        setErrorMessage("Could not load transactions from the API.");
        setStatus("error");
      });
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setFormMessage("");

    const numericAmount = Number(amount);

    if (
      !amount.trim() ||
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0
    ) {
      setFormMessage("Enter an amount greater than zero.");
      return;
    }

    if (!category.trim()) {
      setFormMessage("Enter a category.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(
        editingId !== null
          ? `http://localhost:3000/transactions/${editingId}`
          : "http://localhost:3000/transactions",
        {
          method: editingId !== null ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            type,
            amount: numericAmount,
            category,
            date,
            notes,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not add transaction.");
      }

      if (editingId !== null) {
        setTransactions((currentTransactions) =>
          currentTransactions.map((transaction) =>
            transaction.id === editingId ? data.transaction : transaction,
          ),
        );
        setFormMessage("Transaction updated successfully.");
      } else {
        setTransactions((currentTransactions) => [
          ...currentTransactions,
          data,
        ]);
        setFormMessage("Transaction added successfully.");
      }

      setEditingId(null);
      setAmount("");
      setCategory("");
      setDate(new Date().toISOString().slice(0, 10));
      setNotes("");
    } catch (error) {
      setFormMessage(error.message || "Could not connect to the API.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleEdit(transaction) {
    setEditingId(transaction.id);
    setType(transaction.type);
    setAmount(String(transaction.amount));
    setCategory(transaction.category);
    setDate(transaction.date);
    setNotes(transaction.notes);
    setFormMessage("");
  }

  function handleCancelEdit() {
    setEditingId(null);
    setType("expense");
    setAmount("");
    setCategory("");
    setDate(new Date().toISOString().slice(0, 10));
    setNotes("");
    setFormMessage("");
  }

  async function handleDelete(transactionId) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this transaction?",
    );

    if (!confirmed) {
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:3000/transactions/${transactionId}`,
        {
          method: "DELETE",
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not delete transaction.");
      }

      setTransactions((currentTransactions) =>
        currentTransactions.filter(
          (transaction) => transaction.id !== transactionId,
        ),
      );

      setFormMessage("Transaction deleted successfully.");
    } catch (error) {
      setFormMessage(error.message || "Could not connect to the API.");
    }
  }

  return (
    <main>
      <h1>Cash Flow Tracker</h1>

      <section aria-labelledby="dashboard-heading">
        <h2 id="dashboard-heading">Monthly Overview</h2>

        <div>
          <label htmlFor="selectedMonth">Select Month</label>
          <input
            id="selectedMonth"
            type="month"
            value={selectedMonth}
            onChange={(event) => setSelectedMonth(event.target.value)}
          />
        </div>

        <div>
          <h3>Total Income</h3>
          <p>R{totalIncome.toFixed(2)}</p>
        </div>

        <div>
          <h3>Total Expenses</h3>
          <p>R{totalExpenses.toFixed(2)}</p>
        </div>

        <div>
          <h3>Net Balance</h3>
          <p>R{netBalance.toFixed(2)}</p>
        </div>

        <div>
          <h3>Top Spending Category</h3>
          <p>{topSpendingCategory}</p>
        </div>
      </section>

      <h2>{editingId !== null ? "Edit transaction" : "Add a transaction"}</h2>

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="type">Type</label>
          <select
            id="type"
            value={type}
            onChange={(event) => setType(event.target.value)}
          >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
        </div>

        <div>
          <label htmlFor="amount">Amount (R)</label>
          <input
            id="amount"
            type="number"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="category">Category</label>
          <input
            id="category"
            type="text"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="date">Date</label>
          <input
            id="date"
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="notes">Notes (optional)</label>
          <input
            id="notes"
            type="text"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
          />
        </div>

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? editingId !== null
              ? "Updating..."
              : "Adding..."
            : editingId !== null
              ? "Update Transaction"
              : "Add Transaction"}
        </button>

        {editingId !== null && (
          <button
            type="button"
            onClick={handleCancelEdit}
            disabled={isSubmitting}
          >
            Cancel Edit
          </button>
        )}

        {formMessage && <p role="status">{formMessage}</p>}
      </form>

      <h2>Transactions</h2>

      <div className="transaction-filters">
        <div>
          <label htmlFor="filterType">Filter by Type</label>
          <select
            id="filterType"
            value={filterType}
            onChange={(event) => setFilterType(event.target.value)}
          >
            <option value="all">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
        </div>

        <div>
          <label htmlFor="filterCategory">Filter by Category</label>
          <select
            id="filterCategory"
            value={filterCategory}
            onChange={(event) => setFilterCategory(event.target.value)}
          >
            <option value="all">All Categories</option>
            {[
              ...new Set(
                transactions.map((transaction) => transaction.category),
              ),
            ]
              .sort()
              .map((categoryName) => (
                <option key={categoryName} value={categoryName}>
                  {categoryName}
                </option>
              ))}
          </select>
        </div>

        <div>
          <label htmlFor="searchTerm">Search Category or Notes</label>
          <input
            id="searchTerm"
            type="text"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search transactions..."
          />
        </div>
      </div>

      {status === "loading" && <p>Loading transactions...</p>}
      {status === "error" && <p>{errorMessage}</p>}

      {status === "connected" && transactions.length === 0 && (
        <p>No transactions yet.</p>
      )}

      {status === "connected" && transactions.length > 0 && (
        <ul>
          {filteredTransactions.map((transaction) => (
            <li key={transaction.id} className="transaction-item">
              <span className="transaction-info">
                {transaction.date} - {transaction.category} - {transaction.type}{" "}
                - R{transaction.amount.toFixed(2)}
                {transaction.notes && ` - ${transaction.notes}`}
              </span>
              <div className="transaction-actions">
                <button type="button" onClick={() => handleEdit(transaction)}>
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(transaction.id)}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

export default App;
