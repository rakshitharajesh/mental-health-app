# backend/chatbot/empathetic_chatbot.py

import subprocess
from context_manager import ContextBuilder
import sys
import logging
sys.path.append("../")

# Set up logging once at the top
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class EmpatheticChatbot:
    def __init__(self, model="mistral"):
        self.context_builder = ContextBuilder()
        self.model = model  # can be llama3, phi3, etc.
        self.ollama_path = r"C:\Users\raksh\AppData\Local\Programs\Ollama\ollama.exe"
        # print("where is ollama:",self.ollama_path)


    def generate_response(self, user_message):
        prompt = self.context_builder.build_context_prompt(user_message)

        try:
            result = subprocess.run(
                [self.ollama_path, "run", self.model],
                input=prompt.encode("utf-8"),   # ✅ encode prompt before sending
                capture_output=True,
                text=False                      # ✅ prevent Python from auto-decoding
            )
            
            # ✅ decode output manually using utf-8
            response = result.stdout.decode("utf-8", errors="replace").strip()
            logging.info("Chatbot response generated successfully.")
            return response
        except Exception as e:
            logging.error(f"Error generating response: {e}")
            return "Sorry, something went wrong while generating a response."

if __name__ == "__main__":
    chatbot = EmpatheticChatbot(model="mistral")
    while True:
        user_input = input("You: ")
        response = chatbot.generate_response(user_input)
        print("Chatbot Response:")
        print(response) 
