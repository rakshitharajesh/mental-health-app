import React, { useState } from "react";

function JournalPage({ goBack }) {
  const [showForm, setShowForm] = useState(false);
  const [entry, setEntry] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState(null);

  // -------------------------------
  // 🎙 Voice recording logic
  // -------------------------------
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

  // -------------------------------
  // 📝 Text journal logic
  // -------------------------------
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

  // -------------------------------
  // Render UI
  // -------------------------------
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
        <h2>What would you like to do?</h2>

        {/* 🎙 Talk to Me */}
        {!isRecording ? (
          <button
            onClick={startRecording}
            style={{
              padding: "10px 20px",
              borderRadius: "10px",
              marginRight: "10px",
              cursor: "pointer",
            }}
          >
            🎙 Talk to Me
          </button>
        ) : (
          <button
            onClick={stopRecording}
            style={{
              padding: "10px 20px",
              borderRadius: "10px",
              marginRight: "10px",
              backgroundColor: "#f05454",
              color: "white",
              cursor: "pointer",
            }}
          >
            ⏹ Stop Recording
          </button>
        )}

        {/* 📝 Write Journal Entry */}
        <button
          onClick={() => setShowForm(true)}
          style={{
            padding: "10px 20px",
            borderRadius: "10px",
            marginRight: "10px",
            cursor: "pointer",
          }}
        >
          📝 Write Journal Entry
        </button>

        {/* ⬅ Back */}
        <button
          onClick={goBack}
          style={{
            backgroundColor: "#ccc",
            padding: "10px 20px",
            borderRadius: "10px",
            cursor: "pointer",
          }}
        >
          ⬅ Back
        </button>

        {/* Journal form */}
        {showForm && (
          <div style={{ marginTop: "20px" }}>
            <textarea
              rows="5"
              cols="40"
              placeholder="Write your thoughts..."
              value={entry}
              onChange={(e) => setEntry(e.target.value)}
            />
            <br />
            <button
              onClick={handleTextSubmit}
              style={{
                marginTop: "10px",
                padding: "8px 15px",
                borderRadius: "8px",
                cursor: "pointer",
              }}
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
