import pandas as pd
import numpy as np
import re
from textblob import TextBlob
import nltk
from nltk.sentiment import SentimentIntensityAnalyzer
from datetime import datetime
import logging

# Set up logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


class SentimentAnalyzer:
    def __init__(self):
        """
        Initialize sentiment analyzer with roberta and TextBlob
        """
        try:
            self.sia = SentimentIntensityAnalyzer()
            logger.info("Sentiment analyzer initialized successfully")
        except Exception as e:
            logger.error(f"Error initializing sentiment analyzer: {e}")
            self.sia = None
    
    def analyze_text(self, text):
        """
        Analyze sentiment of a single text entry
        Returns: dict with sentiment scores and labels
        """
        if not text or pd.isna(text):
            return self._get_empty_sentiment()
        
        try:
            # roberta sentiment analysis
            roberta_scores = self.sia.polarity_scores(str(text))
            
            # TextBlob sentiment analysis (as backup)
            blob = TextBlob(str(text))
            textblob_polarity = blob.sentiment.polarity
            textblob_subjectivity = blob.sentiment.subjectivity
            
            # Combined sentiment label
            compound_score = roberta_scores['compound']
            sentiment_label = self._get_sentiment_label(compound_score)
            
            return {
                'roberta_compound': compound_score,
                'roberta_positive': roberta_scores['pos'],
                'roberta_negative': roberta_scores['neg'],
                'roberta_neutral': roberta_scores['neu'],
                'textblob_polarity': textblob_polarity,
                'textblob_subjectivity': textblob_subjectivity,
                'sentiment_label': sentiment_label,
                'confidence': abs(compound_score)
            }
            
        except Exception as e:
            logger.error(f"Error analyzing sentiment for text: {e}")
            return self._get_empty_sentiment()
    
    def _get_sentiment_label(self, compound_score):
        """Convert compound score to human-readable label"""
        if compound_score >= 0.05:
            return 'positive'
        elif compound_score <= -0.05:
            return 'negative'
        else:
            return 'neutral'
    
    def _get_empty_sentiment(self):
        """Return neutral sentiment for empty/invalid text"""
        return {
            'roberta_compound': 0,
            'roberta_positive': 0,
            'roberta_negative': 0,
            'roberta_neutral': 1,
            'textblob_polarity': 0,
            'textblob_subjectivity': 0,
            'sentiment_label': 'neutral',
            'confidence': 0
        }
    
    def analyze_browser_history(self, csv_path='./browser-history-analyzer/history.csv', date=None):
        """
        Analyze sentiment from browser history titles
        """
        try:
            df = pd.read_csv(csv_path, encoding='latin1')
            logger.info(f"Loaded browser history with {len(df)} entries")
            
            results = []

            newdf = df[df['Last visit'].str.contains(date)]
            if newdf.empty:
                newdf = df
            for _, row in newdf.iterrows():
                title = row.get('Title', '')
                sentiment = self.analyze_text(title)
                
                results.append({
                    'last_visit': row.get('Last visit', ''),
                    'url': row.get('URL', ''),
                    'title': title,
                    **sentiment
                })
            
            return results
            
        except Exception as e:
            logger.error(f"Error analyzing browser history: {e}")
            return []
    
    def analyze_journal_entries(self, csv_path='../journal-entries/journal_entries.csv', date=None):
        """
        Analyze sentiment from journal entries
        """
        try:
            df = pd.read_csv(csv_path)
            newdf = df[df['timestamp'].str.contains(date)]
            if newdf.empty: 
                newdf = df
            logger.info(f"Loaded journal entries with {len(newdf)} entries")

            results = []
            for _, row in newdf.iterrows():
                entry = row.get('entry', '')
                sentiment = self.analyze_text(entry)
                results.append({
                    'timestamp': row.get('timestamp', ''),
                    'entry': entry,
                    **sentiment
                })
            
            return results
            
        except Exception as e:
            logger.error(f"Error analyzing journal entries: {e}")
            return []

# Test function for this module
def test_sentiment_analyzer():
    """Test the sentiment analyzer independently"""
    analyzer = SentimentAnalyzer()
    
    # Test with sample texts
    test_texts = [
        "I'm feeling great today!",
        "This is terrible and I hate everything",
        "I feel okay, nothing special",
        "I woke up early today. I wanted to start working but I have been feeling very tired since my exams got over just day before yesterday."
    ]
    
    print("🧪 Testing Sentiment Analyzer:")
    print("=" * 50)
    
    
'''
if __name__ == "__main__":
    analyzer = SentimentAnalyzer()

    # Analyze browser history
    print("=== Browser History Sentiment ===")
    results = analyzer.analyze_browser_history()
    for entry in results:
        print(f"Text: {entry['title'][:60]}...")
        print(f"Sentiment: {entry['sentiment_label']} (Score: {entry['roberta_compound']:.3f})")
        print("-" * 30)

    # Analyze journal entries
    print("\n=== Journal Entry Sentiment ===")
    journal_results = analyzer.analyze_journal_entries()
    for entry in journal_results:
        print(f"Entry: {entry['entry'][:60]}...")
        print(f"Sentiment: {entry['sentiment_label']} (Score: {entry['roberta_compound']:.3f})")
        print("-" * 30)
'''