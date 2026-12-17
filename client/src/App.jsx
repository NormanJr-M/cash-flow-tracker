import { useEffect, useState } from "react";

function App() {
  const [apiMessage, setApiMessage] = useState("Connecting to API...");
  const [apiStatus, setApiStatus] = useState("loading");

  useEffect(() => {
    fetch("http://localhost:3000/health")
      .then((response) => {
        if (!response.ok) {
          throw new Error("API request failed");
        }

        return response.json();
      })
      .then((data) => {
        setApiMessage(data.message);
        setApiStatus("connected");
      })
      .catch(() => {
        setApiMessage("Could not connect to the backend API.");
        setApiStatus("error");
      });
  }, []);

  return (
    <main>
      <h1>Cash Flow Tracker</h1>
      <h2>Backend Connection Test</h2>
      <p>Status: {apiStatus}</p>
      <p>{apiMessage}</p>
    </main>
  );
}

export default App;
