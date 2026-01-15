"""
Process MIDI data into different complexity levels
"""
import statistics
from typing import List, Dict


def process_complexity_levels(midi_data: dict, instrument: str) -> dict:
    """
    Create multiple complexity levels from transcribed MIDI data.
    
    Levels:
    - Beginner: Simplified melody, slower rhythm, easier range
    - Intermediate: Full melody with some simplification
    - Advanced: Full transcription as-is
    
    Args:
        midi_data: Output from transcription
        instrument: Target instrument
        
    Returns:
        dict with notes for each level
    """
    original_notes = midi_data["notes"]
    
    if not original_notes:
        return {
            "beginner": {"notes": [], "description": "No notes detected"},
            "intermediate": {"notes": [], "description": "No notes detected"},
            "advanced": {"notes": [], "description": "No notes detected"}
        }
    
    # Advanced: Full transcription
    advanced_notes = original_notes.copy()
    
    # Intermediate: Remove very short notes (grace notes, quick ornaments)
    intermediate_notes = [
        note for note in original_notes 
        if note["duration"] >= 0.1  # Remove notes shorter than 0.1 seconds
    ]
    
    # Beginner: Further simplification
    beginner_notes = simplify_for_beginner(original_notes)
    
    return {
        "beginner": {
            "notes": beginner_notes,
            "description": f"Simplified melody with {len(beginner_notes)} notes",
            "tempo": 80  # Slower tempo
        },
        "intermediate": {
            "notes": intermediate_notes,
            "description": f"Full melody with {len(intermediate_notes)} notes",
            "tempo": 100
        },
        "advanced": {
            "notes": advanced_notes,
            "description": f"Complete transcription with {len(advanced_notes)} notes",
            "tempo": 120
        }
    }


def simplify_for_beginner(notes: List[Dict]) -> List[Dict]:
    """
    Create beginner-friendly version:
    - Keep only the melody (highest or most prominent notes)
    - Remove very short notes
    - Quantize to simpler rhythms
    - Limit to comfortable range
    """
    if not notes:
        return []
    
    # Filter: Remove very short notes
    filtered = [n for n in notes if n["duration"] >= 0.15]
    
    if not filtered:
        return notes[:10]  # If all notes are short, just take first 10
    
    # Group notes into time buckets (0.25 second intervals)
    bucket_size = 0.25
    buckets = {}
    
    for note in filtered:
        bucket_idx = int(note["start"] / bucket_size)
        if bucket_idx not in buckets:
            buckets[bucket_idx] = []
        buckets[bucket_idx].append(note)
    
    # For each bucket, keep only the highest note (melody line)
    simplified = []
    for bucket_idx in sorted(buckets.keys()):
        bucket_notes = buckets[bucket_idx]
        # Take the highest pitch note
        melody_note = max(bucket_notes, key=lambda n: n["pitch"])
        
        # Quantize start time to nearest 0.25 second
        quantized_start = bucket_idx * bucket_size
        
        # Simplify duration (round to 0.25, 0.5, or 1.0 seconds)
        duration = melody_note["duration"]
        if duration < 0.375:
            quantized_duration = 0.25
        elif duration < 0.75:
            quantized_duration = 0.5
        else:
            quantized_duration = 1.0
        
        simplified.append({
            "pitch": melody_note["pitch"],
            "start": quantized_start,
            "end": quantized_start + quantized_duration,
            "duration": quantized_duration,
            "velocity": max(80, melody_note["velocity"])  # Consistent velocity
        })
    
    # Limit to comfortable piano range (C3 to C6)
    comfortable_range = [n for n in simplified if 48 <= n["pitch"] <= 84]
    
    # If that filters out too much, transpose
    if len(comfortable_range) < len(simplified) * 0.5:
        median_pitch = statistics.median([n["pitch"] for n in simplified])
        target_pitch = 60  # Middle C
        transpose = int(target_pitch - median_pitch)
        
        for note in simplified:
            note["pitch"] = max(48, min(84, note["pitch"] + transpose))
        
        return simplified
    
    return comfortable_range


def quantize_rhythm(notes: List[Dict], grid: float = 0.25) -> List[Dict]:
    """
    Quantize note timings to a grid (e.g., 0.25 seconds = 16th notes at 120 BPM).
    """
    quantized = []
    for note in notes:
        quantized_start = round(note["start"] / grid) * grid
        quantized_duration = max(grid, round(note["duration"] / grid) * grid)
        
        quantized.append({
            **note,
            "start": quantized_start,
            "end": quantized_start + quantized_duration,
            "duration": quantized_duration
        })
    
    return quantized
