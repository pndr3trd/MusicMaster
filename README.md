# MusicMaster - Audio to Sheet Music Converter

A web app that converts audio files to sheet music with multiple complexity levels.

## Features
- Upload audio files (MP3, WAV)
- Convert to sheet music for piano
- 3 complexity levels: Beginner, Intermediate, Advanced
- Play back with visual sheet music
- Expand later: more instruments, Savant & Remix levels

## Quick Start

### Backend Setup (Python)
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python main.py
```

Backend runs on http://localhost:8000

### Frontend Setup (React)
```bash
cd frontend
npm install
npm run dev
```

Frontend runs on http://localhost:5173

## Tech Stack
- **Backend**: Python, FastAPI, Basic Pitch, music21
- **Frontend**: React, Vite, VexFlow, Tone.js
- **AI Model**: Spotify's Basic Pitch (free, open-source)

## Usage
1. Start both backend and frontend
2. Open http://localhost:5173
3. Upload an audio file
4. Select complexity level
5. View and play the generated sheet music

## Next Steps
- Add more instruments (guitar, violin, etc.)
- Add Savant level (extended techniques)
- Add Remix level (AI-powered creative variations)
- Deploy to cloud
