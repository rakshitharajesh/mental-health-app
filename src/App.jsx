import React, { useState } from "react";
import Chatbot from "./Chatbot";
import JournalPage from "./JournalPage";
import { MessageCircle, Palette, MessageSquare } from "lucide-react";

// ✅ Animated Button Component
const Button = ({ children, onClick, style }) => (
  <button
    onClick={onClick}
    style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "10px",
      padding: "18px 28px",
      borderRadius: "18px",
      border: "1px solid rgba(255,255,255,0.25)",
      backgroundColor: "rgba(0,0,0,0.75)",
      color: "white",
      cursor: "pointer",
      fontFamily: "Dosis, sans-serif",
      fontWeight: "600",
      fontSize: "1.05rem",
      transition: "all 0.3s ease",
      boxShadow: "0 4px 14px rgba(0,0,0,0.25)",
      backdropFilter: "blur(6px)",
      ...style,
    }}
    onMouseEnter={(e) => {
      e.target.style.backgroundColor = "#1B1B1B";
      e.target.style.transform = "scale(1.05)";
      e.target.style.boxShadow = "0 6px 20px rgba(105,111,199,0.4)";
    }}
    onMouseLeave={(e) => {
      e.target.style.backgroundColor = "rgba(0,0,0,0.75)";
      e.target.style.transform = "scale(1)";
      e.target.style.boxShadow = "0 4px 14px rgba(0,0,0,0.25)";
    }}
  >
    {children}
  </button>
);

export default function App() {
  const [page, setPage] = useState("home");
  const [wordcloudUrl, setWordcloudUrl] = useState(null);
  const [showWordcloud, setShowWordcloud] = useState(false);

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

  if (page === "chat") return <Chatbot goBack={() => setPage("home")} />;
  if (page === "journal") return <JournalPage goBack={() => setPage("home")} />;

  // --- Dynamic Greeting ---
  const currentHour = new Date().getHours();
  let greeting = "";
  let emoji = "";

  if (currentHour < 12) {
    greeting = "Good Morning";
    emoji = "🌅";
  } else if (currentHour < 17) {
    greeting = "Good Afternoon";
    emoji = "☀️";
  } else {
    greeting = "Good Evening";
    emoji = "🌙";
  }

  return (
    <div
      style={{
        background: "linear-gradient(135deg, #696FC7, #A7AAE1, #F2AEBB)",
        backgroundSize: "400% 400%",
        animation: "gradientShift 15s ease infinite",
        minHeight: "100vh",
        width: "100vw",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "Dosis, sans-serif",
        overflow: "hidden",
      }}
    >
      <style>
        {`
        @keyframes gradientShift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes floatEmoji {
          0% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
          100% { transform: translateY(0); }
        }
      `}
      </style>

      <div
        style={{
          textAlign: "center",
          animation: "fadeUp 1.2s ease forwards",
        }}
      >
        {/* Greeting */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: "12px",
            animation: "fadeUp 1.4s ease forwards",
          }}
        >
          <h1
            style={{
              fontSize: "4rem",
              fontWeight: "800",
              color: "#1B3C53",
              lineHeight: "1.1",
              textShadow: "2px 4px 10px rgba(0,0,0,0.1)",
            }}
          >
            {greeting}, Rakshitha
          </h1>
          <span
            style={{
              fontSize: "4rem",
              animation: "floatEmoji 3s ease-in-out infinite",
            }}
          >
            {emoji}
          </span>
        </div>

        <p
          style={{
            fontSize: "1.6rem",
            fontWeight: "700",
            color: "#636CCB",
            marginTop: "15px",
            opacity: 0,
            animation: "fadeUp 1.6s ease forwards",
            animationDelay: "0.3s",
          }}
        >
          How are you feeling today?
        </p>

        {/* Buttons */}
        <div
          style={{
            marginTop: "50px",
            display: "flex",
            justifyContent: "center",
            flexWrap: "wrap",
            gap: "20px",
            animation: "fadeUp 1.8s ease forwards",
            animationDelay: "0.6s",
          }}
        >
          <Button onClick={() => setPage("journal")}>
            <MessageCircle size={22} /> What's on your mind?
          </Button>

          <Button onClick={fetchWordcloud}>
            <Palette size={22} /> Visualize
          </Button>

          <Button onClick={() => setPage("chat")}>
            <MessageSquare size={22} /> Chat with Me
          </Button>
        </div>

        {/* Wordcloud Modal */}
        {showWordcloud && wordcloudUrl && (
          <div
            style={{
              marginTop: "50px",
              backgroundColor: "rgba(255,255,255,0.85)",
              padding: "24px",
              borderRadius: "18px",
              boxShadow: "0 10px 24px rgba(0,0,0,0.2)",
              display: "inline-block",
              animation: "fadeUp 0.8s ease forwards",
            }}
          >
            <h3
              style={{
                color: "#1B3C53",
                fontWeight: "700",
                marginBottom: "10px",
              }}
            >
              Your Emotional Wordcloud 💭
            </h3>
            <img
              src={wordcloudUrl}
              alt="Wordcloud Visualization"
              style={{
                maxWidth: "400px",
                borderRadius: "12px",
                marginTop: "10px",
                boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
              }}
            />
            <br />
            <button
              onClick={() => setShowWordcloud(false)}
              style={{
                marginTop: "18px",
                backgroundColor: "#A3485A",
                color: "white",
                padding: "10px 22px",
                border: "none",
                borderRadius: "10px",
                cursor: "pointer",
                fontWeight: "600",
                fontFamily: "Dosis, sans-serif",
                transition: "transform 0.2s ease",
              }}
              onMouseEnter={(e) => (e.target.style.transform = "scale(1.05)")}
              onMouseLeave={(e) => (e.target.style.transform = "scale(1)")}
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
