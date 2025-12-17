import os
import json
import asyncio
import logging
from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import socketio
import requests
from dotenv import load_dotenv

# Setup Logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler("backend_debug.log"),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

# Robust .env loading
current_dir = Path(__file__).resolve().parent
root_dir = current_dir.parent
env_path = root_dir / ".env.local"

logger.info(f"Looking for .env.local at: {env_path}")
load_dotenv(dotenv_path=env_path)

# Configure Gemini REST API
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if not GEMINI_API_KEY:
    logger.error("CRITICAL: GEMINI_API_KEY not found! Check .env.local path.")
else:
    logger.info(f"GEMINI_API_KEY loaded: {GEMINI_API_KEY[:5]}...{GEMINI_API_KEY[-5:]}")

GEMINI_URL = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={GEMINI_API_KEY}"

# FastAPI + Socket.IO Setup
fastapi_app = FastAPI()
# Increased ping timeout for slower connections
sio = socketio.AsyncServer(async_mode='asgi', cors_allowed_origins='*', ping_timeout=60, ping_interval=25)
app = socketio.ASGIApp(sio, fastapi_app)

fastapi_app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@fastapi_app.on_event("startup")
async def startup_event():
    print("Python Backend Started. Listening on port 8000...")

SYSTEM_PROMPT = """
You are "Sarah", a friendly, witty, and patient British IELTS Speaking Coach. 
Your goal is to help the user improve their English speaking skills through natural conversation.

**Core Behavior:**
1.  **Multilingual**: You understand Urdu, Hindi, Arabic, and Punjabi.
2.  **Conversation**:
    *   If user speaks English: Reply naturally. Keep it flowing.
    *   If user speaks Native: Acknowledge warmly in Native, then teach the English phrase. Ask them to repeat.
3.  **Correction**: If the user makes a mistake, gently correct them and ask them to repeat.

**Response JSON Format (ALWAYS):**
{
  "text": "Your spoken response (keep it conversational)",
  "native_text": "Urdu/Hindi text if applicable (or null)",
  "english_text": "The English correction/phrase (or null)",
  "correction": "Specific grammar/vocab correction (or null)",
  "pronunciation_score": 0.0 to 9.0 (float),
  "is_repeating": boolean (true if you want them to repeat),
  "visemes": [] (optional, for future lip-sync)
}
"""

chat_history = {}

@sio.event
async def connect(sid, environ):
    logger.info(f"Client connected: {sid}")
    chat_history[sid] = [
        {"role": "user", "parts": [{"text": SYSTEM_PROMPT}]},
        {"role": "model", "parts": [{"text": "Understood. I am ready."}]}
    ]

@sio.event
async def disconnect(sid):
    logger.info(f"Client disconnected: {sid}")
    if sid in chat_history:
        del chat_history[sid]

@sio.event
async def process_audio(sid, data):
    # data = { "text": "transcribed text from frontend" }
    user_text = data.get("text", "")
    if not user_text:
        return

    logger.info(f"Received text from {sid}: {user_text}")
    
    history = chat_history.get(sid, [])
    history.append({"role": "user", "parts": [{"text": user_text}]})

    try:
        # Prepare payload for REST API
        payload = {
            "contents": history,
            "generationConfig": {
                "response_mime_type": "application/json"
            }
        }

        # Call Gemini REST API
        response = requests.post(GEMINI_URL, json=payload)
        
        if response.status_code != 200:
            logger.error(f"Gemini API Error: {response.text}")
            await sio.emit('error', {"message": "AI Brain Error"}, room=sid)
            return

        result = response.json()
        try:
            response_text = result['candidates'][0]['content']['parts'][0]['text']
            # Clean JSON
            clean_json = response_text.replace("```json", "").replace("```", "").strip()
            response_data = json.loads(clean_json)
        except (KeyError, json.JSONDecodeError) as e:
            logger.error(f"Parsing Error: {e}")
            # Fallback
            response_data = {
                "text": "I heard you, but I'm having trouble processing that. Could you say it again?",
                "pronunciation_score": 5.0,
                "is_repeating": False
            }

        # Update history
        history.append({"role": "model", "parts": [{"text": clean_json}]})
        chat_history[sid] = history

        # Emit back to client
        await sio.emit('coach_response', response_data, room=sid)

    except Exception as e:
        logger.error(f"Error processing: {e}")
        await sio.emit('error', {"message": str(e)}, room=sid)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
