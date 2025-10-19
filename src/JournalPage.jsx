import React, { useState } from "react";

function JournalPage({ goBack }) {
  const [showForm, setShowForm] = useState(false);
  const [entry, setEntry] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState(null);

  // --- Voice recording logic (unchanged) ---
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks = [];

      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = async () => {
        const blob = new Blob(chunks, { type: "audio/wav" });
        const formData = new FormData();
        formData.append("file", blob, "voice_entry.wav");

        try {
          const response = await fetch("http://localhost:5001/voice-entry", {
            method: "POST",
            body: formData,
          });
          const data = await response.json();
          alert("Voice entry saved: " + data.message);
        } catch (err) {
          alert("Error saving voice entry: " + err.message);
        }
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
    } catch (err) {
      alert("Microphone access denied or unavailable.");
      console.error(err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorder) {
      mediaRecorder.stop();
      setIsRecording(false);
    }
  };

  // --- Text journal logic (unchanged) ---
  const handleTextSubmit = async () => {
    if (!entry.trim()) return alert("Please write something!");
    const response = await fetch("http://localhost:5001/text-entry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entry }),
    });
    const data = await response.json();
    alert("Entry saved: " + data.message);
    setEntry("");
  };

  // --- UI ---
  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100vw",
        background:
          "linear-gradient(135deg, #BADFDB 0%, #A7AAE1 50%, #F5D3C4 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "Dosis, sans-serif",
        color: "#1B3C53",
        padding: "20px",
      }}
    >
      <div
        style={{
          textAlign: "center",
          background: "rgba(255, 255, 255, 0.85)",
          backdropFilter: "blur(10px)",
          borderRadius: "20px",
          padding: "40px 60px",
          boxShadow: "0 8px 32px rgba(163, 72, 90, 0.2)",
          maxWidth: "600px",
          width: "90%",
          animation: "fadeIn 0.8s ease",
        }}
      >
        <h2
          style={{
            fontSize: "2rem",
            fontWeight: "700",
            marginBottom: "25px",
            color: "#696FC7",
          }}
        >
          What would you like to do today?
        </h2>

        {/* 🎙 Talk to Me */}
        {!isRecording ? (
          <button
            onClick={startRecording}
            style={{
              padding: "12px 24px",
              borderRadius: "12px",
              border: "none",
              background:
                "linear-gradient(135deg, #696FC7, #A7AAE1, #F2AEBB)",
              color: "white",
              cursor: "pointer",
              fontWeight: "600",
              margin: "8px",
              transition: "all 0.3s ease",
              boxShadow: "0 4px 14px rgba(0,0,0,0.15)",
            }}
            onMouseEnter={(e) =>
              (e.target.style.transform = "scale(1.05)")
            }
            onMouseLeave={(e) => (e.target.style.transform = "scale(1)")}
          >
            🎙 Talk to Me
          </button>
        ) : (
          <button
            onClick={stopRecording}
            style={{
              padding: "12px 24px",
              borderRadius: "12px",
              border: "none",
              backgroundColor: "#A3485A",
              color: "white",
              fontWeight: "600",
              cursor: "pointer",
              margin: "8px",
              boxShadow: "0 4px 14px rgba(0,0,0,0.15)",
            }}
          >
            ⏹ Stop Recording
          </button>
        )}

        {/* 📝 Write Journal Entry */}
        <button
          onClick={() => setShowForm(true)}
          style={{
            padding: "12px 24px",
            borderRadius: "12px",
            border: "none",
            background: "linear-gradient(135deg, #BADFDB, #696FC7)",
            color: "#1B3C53",
            fontWeight: "600",
            cursor: "pointer",
            margin: "8px",
            boxShadow: "0 4px 14px rgba(0,0,0,0.15)",
          }}
        >
          📝 Write Journal Entry
        </button>

        {/* ⬅ Back */}
        <button
          onClick={goBack}
          style={{
            padding: "12px 24px",
            borderRadius: "12px",
            border: "none",
            backgroundColor: "#F5D3C4",
            color: "#A3485A",
            fontWeight: "600",
            cursor: "pointer",
            margin: "8px",
            boxShadow: "0 4px 14px rgba(0,0,0,0.15)",
          }}
        >
          ⬅ Back
        </button>

        {/* Journal Form */}
        {showForm && (
          <div
            style={{
              marginTop: "25px",
              animation: "fadeIn 0.6s ease",
            }}
          >
            <textarea
              rows="6"
              cols="45"
              placeholder="Write your thoughts..."
              value={entry}
              onChange={(e) => setEntry(e.target.value)}
              style={{
                width: "100%",
                padding: "12px",
                borderRadius: "12px",
                border: "1px solid #A7AAE1",
                resize: "none",
                fontFamily: "Dosis, sans-serif",
                fontSize: "1rem",
                backgroundColor: "rgba(255,255,255,0.8)",
                outline: "none",
                boxShadow: "inset 0 2px 6px rgba(0,0,0,0.1)",
                color: "#1B3C53",
              }}
            />
            <br />
            <button
              onClick={handleTextSubmit}
              style={{
                marginTop: "12px",
                padding: "10px 22px",
                borderRadius: "10px",
                border: "none",
                background:
                  "linear-gradient(135deg, #A7AAE1, #F2AEBB, #F5D3C4)",
                color: "#1B3C53",
                fontWeight: "700",
                cursor: "pointer",
                transition: "transform 0.2s ease",
              }}
              onMouseEnter={(e) =>
                (e.target.style.transform = "scale(1.05)")
              }
              onMouseLeave={(e) => (e.target.style.transform = "scale(1)")}
            >
              Submit Text
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default JournalPage;
