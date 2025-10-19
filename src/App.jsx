import React, { useState } from "react";
import Chatbot from "./Chatbot";
import JournalPage from "./JournalPage";

function App() {
  const [page, setPage] = useState("home"); // "home" | "journal" | "chat"
  const [wordcloudUrl, setWordcloudUrl] = useState(null);
  const [showWordcloud, setShowWordcloud] = useState(false);

  // Fetch Sentiment Visualization
  const fetchWordcloud = async () => {
    try {
      const res = await fetch("http://localhost:5001/sentiment-summary");
      const url = await res.text();
      if (url) {
        setWordcloudUrl(url);
        setShowWordcloud(true);
      } else {
        alert("No visualization available yet!");
      }
    } catch (err) {
      alert("Error fetching wordcloud: " + err.message);
    }
  };

  // Routing logic
  if (page === "chat") return <Chatbot goBack={() => setPage("home")} />;
  if (page === "journal") return <JournalPage goBack={() => setPage("home")} />;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        height: "100vh",
        width: "100vw",
      }}
    >
      <div style={{ textAlign: "center" }}>
        <h1>Good Evening, Rakshitha 🌙</h1>
        <p>How are you feeling today?</p>

        <div style={{ marginTop: "30px" }}>
          <button
            onClick={() => setPage("journal")}
            style={{
              marginRight: "10px",
              padding: "10px 20px",
              borderRadius: "10px",
              cursor: "pointer",
            }}
          >
            💭 What’s on your mind?
          </button>

          <button
            onClick={fetchWordcloud}
            style={{
              marginRight: "10px",
              padding: "10px 20px",
              borderRadius: "10px",
              cursor: "pointer",
            }}
          >
            📊 Visualize
          </button>

          <button
            onClick={() => setPage("chat")}
            style={{
              padding: "10px 20px",
              borderRadius: "10px",
              cursor: "pointer",
            }}
          >
            💬 Chat with Me
          </button>
        </div>

        {/* Wordcloud Modal */}
        {showWordcloud && wordcloudUrl && (
          <div
            style={{
              marginTop: "30px",
              backgroundColor: "#f9f9f9",
              padding: "20px",
              borderRadius: "12px",
              boxShadow: "0 0 10px rgba(0,0,0,0.2)",
              display: "inline-block",
            }}
          >
            <h3>Your Emotional Wordcloud 💭</h3>
            <img
              src={wordcloudUrl}
              alt="Wordcloud Visualization"
              style={{
                maxWidth: "400px",
                borderRadius: "10px",
                marginTop: "10px",
              }}
            />
            <br />
            <button
              onClick={() => setShowWordcloud(false)}
              style={{
                marginTop: "15px",
                backgroundColor: "#f05454",
                color: "white",
                padding: "8px 15px",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
              }}
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
