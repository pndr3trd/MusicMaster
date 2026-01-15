from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import os
import tempfile
import shutil
from pathlib import Path

from transcription import transcribe_audio
from complexity_processor import process_complexity_levels

app = FastAPI(title="MusicMaster API")

# CORS middleware for local development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Vite default port
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create temp directory for uploads
UPLOAD_DIR = Path("temp_uploads")
UPLOAD_DIR.mkdir(exist_ok=True)


@app.get("/")
async def root():
    return {"message": "MusicMaster API", "status": "running"}


@app.post("/transcribe")
async def transcribe(
    file: UploadFile = File(...),
    instrument: str = "piano"
):
    """
    Transcribe audio file to sheet music at multiple complexity levels.
    
    Args:
        file: Audio file (MP3, WAV, etc.)
        instrument: Target instrument (currently only piano supported)
    
    Returns:
        JSON with MIDI data for each complexity level
    """
    
    if instrument != "piano":
        raise HTTPException(400, "Currently only piano is supported")
    
    # Save uploaded file temporarily
    temp_path = UPLOAD_DIR / file.filename
    try:
        with temp_path.open("wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        print(f"Processing: {file.filename}")
        
        # Step 1: Transcribe audio to MIDI using Basic Pitch
        midi_data = transcribe_audio(str(temp_path))
        
        # Step 2: Process into different complexity levels
        levels = process_complexity_levels(midi_data, instrument)
        
        return JSONResponse({
            "success": True,
            "filename": file.filename,
            "instrument": instrument,
            "levels": levels
        })
        
    except Exception as e:
        print(f"Error processing file: {e}")
        raise HTTPException(500, f"Processing failed: {str(e)}")
    
    finally:
        # Cleanup
        if temp_path.exists():
            temp_path.unlink()


@app.get("/health")
async def health():
    return {"status": "healthy"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
