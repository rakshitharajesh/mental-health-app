import os
import pandas as pd
from sentiment import SentimentAnalyzer
import logging
import matplotlib
matplotlib.use('Agg')  # ✅ Use non-GUI backend for Flask threads
import matplotlib.pyplot as plt
from wordcloud import WordCloud

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class ContextSentiment:
    def __init__(self):
        self.analyzer = SentimentAnalyzer()

    def get_visualization(self, history_path="None", journal_path="None", date=None):
        try:
            backend_dir = os.path.dirname(os.path.abspath(__file__))
            if history_path == "None":
                history_path = os.path.join(backend_dir, "browser-history-analyzer", "history.csv")
            if journal_path == "None":
                journal_path = os.path.join(backend_dir, "..", "journal-entries", "journal_entries.csv")

            history_path = os.path.normpath(history_path)
            journal_path = os.path.normpath(journal_path)
            logger.info("Combined sentiment analysis...")

            history_results = self.analyzer.analyze_browser_history(history_path, date)
            journal_results = self.analyzer.analyze_journal_entries(journal_path, date)

            df_history = pd.DataFrame(history_results)
            df_journal = pd.DataFrame(journal_results)

            df_history['source'] = 'browser_history'
            df_journal['source'] = 'journal_entries'
            combined_df = pd.concat([df_history, df_journal], ignore_index=True)
            # ✅ Generate word cloud image without GUI blocking
            text = " ".join(combined_df['entry'].dropna())
            wc = WordCloud(width=800, height=400, background_color="white", colormap="coolwarm").generate(text)

            fig, ax = plt.subplots(figsize=(8, 4))
            ax.imshow(wc, interpolation='bilinear')
            ax.axis("off")
            ax.set_title("Your Emotional Vocabulary ☁️")

            output_dir = os.path.join(backend_dir, "static")
            os.makedirs(output_dir, exist_ok=True)
            output_path = os.path.join(output_dir, "sentiment_wordcloud.png")
            plt.savefig(output_path, bbox_inches='tight')
            plt.close(fig)
            logger.info(f"✅ Word cloud saved at: {output_path}")
            return output_path
        except Exception as e:
            logger.error(f"Error in the wordcloud function: {e}")
            return ""
    def get_combined_sentiment(self, history_path="None", journal_path="None", date=None):
        try:
            backend_dir = os.path.dirname(os.path.abspath(__file__))
            if history_path == "None":
                history_path = os.path.join(backend_dir, "browser-history-analyzer", "history.csv")
            if journal_path == "None":
                journal_path = os.path.join(backend_dir, "..", "journal-entries", "journal_entries.csv")

            history_path = os.path.normpath(history_path)
            journal_path = os.path.normpath(journal_path)
            logger.info("Combined sentiment analysis...")

            history_results = self.analyzer.analyze_browser_history(history_path, date)
            journal_results = self.analyzer.analyze_journal_entries(journal_path, date)

            df_history = pd.DataFrame(history_results)
            df_journal = pd.DataFrame(journal_results)

            df_history['source'] = 'browser_history'
            df_journal['source'] = 'journal_entries'
            entries = df_journal['entry']
            print(entries)
            combined_df = pd.concat([df_history, df_journal], ignore_index=True)

            summary = round(combined_df['sentiment_label'].value_counts(normalize=True), 3).to_dict()
            avg_confidence = round(combined_df['confidence'].mean(), 3)

            logger.info(f"Sentiment Summary: {summary}")
            return {
                "summary": summary,
                "average_confidence": avg_confidence,
                "entries": entries,
            }

        except Exception as e:
            logger.error(f"Error during combined sentiment analysis: {e}")
            return {"summary": {}, "entries": [], "error": str(e)}

'''if __name__ == "__main__":
    context = ContextSentiment()
    results = context.get_combined_sentiment(date='2025-10-19')
    print("Summary: ", results['summary'])
    print("Average Confidence:", results['average_confidence'])
    print("Data: ", results['entries'])
    results = context.get_visualization(date='2025-10-18')'''