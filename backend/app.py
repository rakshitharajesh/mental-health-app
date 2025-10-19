import sys
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import csv
import os
sys.path.append("./chatbot")
from datetime import datetime
from pydub import AudioSegment
from pydub.silence import split_on_silence
import speech_recognition as sr
sys.path.append("./chatbot")

app = Flask(__name__)
CORS(app)

# -------------------------------
# Configuration
# -------------------------------
os.environ["PATH"] += os.pathsep + r"C:/ffmpeg/ffmpeg-2025-10-09-git-469aad3897-essentials_build/bin"

r = sr.Recognizer()

BASE_DIR = os.path.join(os.getcwd(), "../journal-entries")
CSV_FILE = os.path.join(BASE_DIR, "journal_entries.csv")
VOICE_DIR = os.path.join(BASE_DIR, "voice-entries")

# Ensure directories exist
os.makedirs(BASE_DIR, exist_ok=True)
os.makedirs(VOICE_DIR, exist_ok=True)

# Ensure CSV file exists with headers
if not os.path.exists(CSV_FILE):
    with open(CSV_FILE, mode="w", newline="", encoding="utf-8") as file:
        writer = csv.writer(file)
        writer.writerow(["timestamp", "content"])


# -------------------------------
# Helper Functions
# -------------------------------
def transcribe_audio(file_path):
    """Transcribe small audio file."""
    with sr.AudioFile(file_path) as source:
        audio_listened = r.record(source)
        try:
            text = r.recognize_google(audio_listened)
        except sr.UnknownValueError:
            text = ""
        return text


def get_large_audio_transcription_on_silence(path):
    """Split long audio into chunks and transcribe each."""
    sound = AudioSegment.from_file(path)
    chunks = split_on_silence(
        sound,
        min_silence_len=500,
        silence_thresh=sound.dBFS - 14,
        keep_silence=500,
    )

    folder_name = "audio-chunks"
    os.makedirs(folder_name, exist_ok=True)

    whole_text = ""
    for i, audio_chunk in enumerate(chunks, start=1):
        chunk_filename = os.path.join(folder_name, f"chunk{i}.wav")
        audio_chunk.export(chunk_filename, format="wav")

        text = transcribe_audio(chunk_filename)
        if text:
            text = f"{text.capitalize()}. "
            print(chunk_filename, ":", text)
            whole_text += text
        else:
            print(chunk_filename, ": [Unrecognized or silent chunk]")

    return whole_text


# -------------------------------
# Routes
# -------------------------------
@app.route("/text-entry", methods=["POST"])
def text_entry():
    data = request.get_json(force=True)
    entry = data.get("entry", "").strip()
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    if not entry:
        return jsonify({"error": "Empty entry received"}), 400

    with open(CSV_FILE, mode="a", newline="", encoding="utf-8") as file:
        writer = csv.writer(file)
        writer.writerow([timestamp, entry])
    print("Text entry saved:", entry)
    return jsonify({"message": "Text entry saved successfully!"})


@app.route("/voice-entry", methods=["POST"])
def voice_entry():
    """Handle a single voice recording and append its transcription to CSV"""
    if "file" not in request.files:
        return jsonify({"error": "No file provided"}), 400

    file = request.files["file"]
    filename = f"voice_{datetime.now().strftime('%Y-%m-%d_%H-%M-%S')}.wav"
    file_path = os.path.join(VOICE_DIR, filename)
    file.save(file_path)

    # Transcribe
    print(f"🎧 Transcribing {filename} ...")
    text = get_large_audio_transcription_on_silence(file_path)
    print(f"✅ Transcription: {text}")

    # Append to CSV
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    with open(CSV_FILE, mode="a", newline="", encoding="utf-8") as file:
        writer = csv.writer(file)
        writer.writerow([timestamp, text])

    return jsonify({"message": "Voice entry added", "content": text})


@app.route("/chat", methods=["POST"])
def chat():
    from chatbot.empathetic_chatbot import EmpatheticChatbot
    chatbot = EmpatheticChatbot(model="mistral")

    try:
        data = request.get_json()
        user_message = data.get("message", "")
        response = chatbot.generate_response(user_message)
        return jsonify({"reply": response})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# --------------------------
# 📊 Sentiment summary visualization
# --------------------------
@app.route("/sentiment-summary", methods=["GET"])
def get_sentiment_summary():
    try:
        from datetime import date
        from context_sentiment import ContextSentiment
        sentiment = ContextSentiment()
        wordcloud_path = sentiment.get_visualization(date=date.today().strftime("%Y-%m-%d"))
        wordcloud_url = f"http://127.0.0.1:5001/static/{os.path.basename(wordcloud_path)}" if wordcloud_path else ""
        return wordcloud_url
    except Exception as e:
        print(e)


@app.route("/static/<path:filename>")
def serve_static(filename):
    return send_from_directory("static", filename)



# -------------------------------
# Run Flask
# -------------------------------
if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5001, debug=True)
