// src/Chatbot.jsx
import React, { useState } from "react";

function Chatbot({ goBack }) {
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);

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
    <div>
      <h2>💬 Chatbot</h2>
      <div
        style={{
          border: "1px solid #ccc",
          height: "200px",
          overflowY: "auto",
          padding: "10px",
          marginBottom: "10px",
        }}
      >
        {chat.map((msg, i) => (
          <p key={i}>
            <strong>{msg.sender}:</strong> {msg.text}
          </p>
        ))}
      </div>
      <form onSubmit={sendMessage}>
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type your message..."
          style={{ width: "300px", padding: "8px" }}
        />
        <button type="submit">Send</button>
      </form>

      {/* 🔙 Back button added here */}
      <button onClick={goBack} style={{ marginTop: "10px" }}>
        ⬅ Back
      </button>
    </div>
  );
}

export default Chatbot;
