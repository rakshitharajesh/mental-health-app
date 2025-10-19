// src/Chatbot.jsx
import React, { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Send, ArrowLeft } from "lucide-react";

function Chatbot({ goBack }) {
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);
  const chatEndRef = useRef(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [chat]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    const userMsg = { sender: "You", text: message };
    setChat([...chat, userMsg]);
    setMessage("");

    try {
      const res = await fetch("http://127.0.0.1:5001/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });

      const data = await res.json();
      setChat((prev) => [...prev, { sender: "Bot", text: data.reply }]);
    } catch (err) {
      console.error("Error fetching from backend:", err);
      setChat((prev) => [
        ...prev,
        { sender: "Bot", text: "⚠️ Could not connect to backend." },
      ]);
    }
  };

  return (
    <div
      className="flex items-center justify-center min-h-screen px-4 min-w-screen"
      style={{
        background: "linear-gradient(135deg, #842A3B, #A376A2, #BBDCE5)",
        backgroundSize: "200% 200%",
        animation: "gradientMove 12s ease infinite",
        fontFamily: "Dosis, sans-serif",
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="bg-white/90 backdrop-blur-md rounded-2xl shadow-2xl p-8 w-full max-w-lg flex flex-col items-center"
      >
        {/* Header */}
        <div className="flex items-center justify-around mb-6 w-full text-center ">
          <h2
            style={{
              color: "#41151dff",
              fontSize: "2rem",
              fontWeight: "700",
            }}
          >
            💬 Chat with Me
          </h2>
          <button
            onClick={goBack}
            style={{
              backgroundColor: "#A3485A",
              border: "none",
              color: "white",
              borderRadius: "10px",
              padding: "8px 12px",
              cursor: "pointer",
              fontWeight: "600",
              display: "flex",
              alignItems: "center",
              transition: "0.3s",
            }}
            onMouseEnter={(e) => (e.target.style.backgroundColor = "#842A3B")}
            onMouseLeave={(e) => (e.target.style.backgroundColor = "#A3485A")}
          >
            <ArrowLeft size={18} style={{ marginRight: "5px" }} />
            Back
          </button>
        </div>

        {/* Chat Area */}
        <div
          style={{
            width: "90%",
            height: "360px",
            overflowY: "auto",
            padding: "15px",
            borderRadius: "14px",
            backgroundColor: "rgba(255,255,255,0.6)",
            boxShadow: "inset 0 2px 8px rgba(0,0,0,0.05)",
            scrollBehavior: "smooth",
          }}
        >
          {chat.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              style={{
                display: "flex",
                justifyContent:
                  msg.sender === "You" ? "flex-end" : "flex-start",
                marginBottom: "10px",
              }}
            >
              <div
                style={{
                  backgroundColor:
                    msg.sender === "You" ? "#A3485A" : "#BBDCE5",
                  color: msg.sender === "You" ? "white" : "#1B3C53",
                  padding: "10px 16px",
                  borderRadius:
                    msg.sender === "You"
                      ? "18px 18px 4px 18px"
                      : "18px 18px 18px 4px",
                  maxWidth: "70%",
                  boxShadow: "0 3px 8px rgba(0,0,0,0.1)",
                  fontWeight: "500",
                  fontSize: "1rem",
                }}
              >
                {msg.text}
              </div>
            </motion.div>
          ))}
          <div ref={chatEndRef} />
        </div>

        {/* Input Section */}
        <form
          onSubmit={sendMessage}
          className="flex items-center mt-5 bg-white rounded-xl shadow-inner px-3 py-2"
          style={{
            width: "90%",
            border: "1px solid #ddd",
          }}
        >
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type your message..."
            style={{
              flex: 1,
              border: "none",
              outline: "none",
              fontSize: "1rem",
              background: "transparent",
              padding: "10px",
              color: "#333",
            }}
          />
          <button
            type="submit"
            style={{
              backgroundColor: "#A3485A",
              color: "white",
              border: "none",
              borderRadius: "10px",
              padding: "10px 14px",
              cursor: "pointer",
              transition: "0.3s",
            }}
            onMouseEnter={(e) => (e.target.style.backgroundColor = "#842A3B")}
            onMouseLeave={(e) => (e.target.style.backgroundColor = "#A3485A")}
          >
            <Send size={20} />
          </button>
        </form>
      </motion.div>

      {/* Gradient Animation */}
      <style>{`
        @keyframes gradientMove {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
      `}</style>
    </div>
  );
}

export default Chatbot;
