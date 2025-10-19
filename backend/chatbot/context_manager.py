# backend/chatbot/context_builder.py
import sys
sys.path.append("../")
from datetime import date, timedelta
from context_sentiment import ContextSentiment

class ContextBuilder:
    def __init__(self):
        self.sentiment = ContextSentiment()

    def get_recent_context(self, days=1):
        recent_date = (date.today().strftime("%Y-%m-%d"))
        return self.sentiment.get_combined_sentiment(date=recent_date)

    def build_context_prompt(self, user_message):
        context = self.get_recent_context()
        summary = context.get("summary", {})
        mood = max(summary, key=summary.get) if summary else "neutral"
        entries = context.get("entries", {})
        emotional_prompt = f"""
        You are an empathetic companion chatbot.
        The user's recent emotional trend is mostly **{mood}**.
        Sentiment distribution: {summary}.
        User entry: {entries}.
        Respond kindly, warmly, and reflectively — like a supportive friend.
        Avoid being clinical or overly formal.
        """
        return f"{emotional_prompt}\n\nUser: {user_message}\nCompanion:"

if __name__ == "__main__":
    cb = ContextBuilder()
    ans = cb.build_context_prompt("hi what are you doing?")
