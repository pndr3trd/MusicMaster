"""
Audio to MIDI transcription using Basic Pitch
"""
import tempfile
from pathlib import Path
from basic_pitch.inference import predict
from basic_pitch import ICASSP_2022_MODEL_PATH
import mido


def transcribe_audio(audio_path: str) -> dict:
    """
    Transcribe audio file to MIDI using Spotify's Basic Pitch.
    
    Args:
        audio_path: Path to audio file
        
    Returns:
        dict with MIDI note data
    """
    print(f"Transcribing: {audio_path}")
    
    # Run Basic Pitch model
    model_output, midi_data, note_events = predict(
        audio_path,
        ICASSP_2022_MODEL_PATH
    )
    
    # Convert to our internal format
    notes = []
    
    for note_event in note_events:
        start_time = note_event[0]  # Start time in seconds
        end_time = note_event[1]    # End time in seconds
        pitch = int(note_event[2])  # MIDI pitch number
        velocity = int(note_event[3] * 127)  # Convert amplitude to MIDI velocity
        
        notes.append({
            "pitch": pitch,
            "start": start_time,
            "end": end_time,
            "duration": end_time - start_time,
            "velocity": velocity
        })
    
    print(f"Extracted {len(notes)} notes")
    
    return {
        "notes": notes,
        "total_duration": max([n["end"] for n in notes]) if notes else 0
    }


def notes_to_midi_file(notes: list, output_path: str, tempo: int = 120):
    """
    Convert note list to MIDI file (utility function).
    
    Args:
        notes: List of note dictionaries
        output_path: Where to save MIDI file
        tempo: Tempo in BPM
    """
    mid = mido.MidiFile()
    track = mido.MidiTrack()
    mid.tracks.append(track)
    
    # Set tempo
    track.append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(tempo)))
    
    # Convert notes to MIDI messages
    ticks_per_beat = mid.ticks_per_beat
    seconds_per_tick = 60.0 / (tempo * ticks_per_beat)
    
    # Sort notes by start time
    sorted_notes = sorted(notes, key=lambda n: n["start"])
    
    current_time = 0
    for note in sorted_notes:
        # Note on
        delta_time = int((note["start"] - current_time) / seconds_per_tick)
        track.append(mido.Message('note_on', note=note["pitch"], 
                                 velocity=note["velocity"], time=delta_time))
        current_time = note["start"]
        
        # Note off
        delta_time = int(note["duration"] / seconds_per_tick)
        track.append(mido.Message('note_off', note=note["pitch"], 
                                 velocity=0, time=delta_time))
        current_time = note["end"]
    
    mid.save(output_path)
    print(f"MIDI saved to: {output_path}")
