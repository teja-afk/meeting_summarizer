import requests
import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# API endpoint for transcribe and summarize
url = "http://127.0.0.1:8000/api/v1/transcription/transcribe-and-summarize"

# Path to your test audio file
# You can modify this path to point to your own audio file
file_path = r"C:\Users\teja\Desktop\Meeting Summarizer\ai-pipeline\sample-recordings\[REC] Key Meeting - Engineering (Public Stream).mp4"

# Check if the file exists
if not os.path.exists(file_path):
    print(f"File not found: {file_path}")
    print("Please check the file path and ensure the audio file exists.")
    exit(1)

try:
    # Open and send the file to the transcription API
    with open(file_path, "rb") as f:
        files = {"file": (file_path, f, "audio/mpeg")}
        response = requests.post(url, files=files)
    
    # Print the response
    print("Status:", response.status_code)
    
    # Try to parse and print JSON response
    try:
        print("Response:", response.json())
    except Exception as e:
        print("Response (raw):", response.text)
        print("Error parsing JSON:", e)
        
except requests.exceptions.ConnectionError:
    print("Error: Could not connect to the server.")
    print("Please make sure the ai-pipeline server is running on http://127.0.0.1:8000")
except Exception as e:
    print(f"An error occurred: {e}")
