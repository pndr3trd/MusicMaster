import { useState, useEffect, useRef } from 'react'
import * as Tone from 'tone'
import './AudioPlayer.css'

function AudioPlayer({ notes, tempo }) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const synthRef = useRef(null)
  const partRef = useRef(null)

  useEffect(() => {
    // Initialize synth
    if (!synthRef.current) {
      synthRef.current = new Tone.PolySynth(Tone.Synth).toDestination()
    }

    return () => {
      // Cleanup
      if (partRef.current) {
        partRef.current.dispose()
      }
    }
  }, [])

  useEffect(() => {
    // Update tempo
    Tone.Transport.bpm.value = tempo
  }, [tempo])

  const midiToFrequency = (midiNumber) => {
    return Tone.Frequency(midiNumber, "midi").toFrequency()
  }

  const handlePlay = async () => {
    if (!notes || notes.length === 0) return

    // Ensure audio context is started
    await Tone.start()

    if (isPlaying) {
      // Stop playback
      Tone.Transport.stop()
      Tone.Transport.cancel()
      setIsPlaying(false)
      setCurrentTime(0)
      return
    }

    // Clear previous part
    if (partRef.current) {
      partRef.current.dispose()
    }

    // Create sequence of notes
    const events = notes.map(note => ({
      time: note.start,
      note: midiToFrequency(note.pitch),
      duration: note.duration
    }))

    // Create a Part to play the notes
    partRef.current = new Tone.Part((time, event) => {
      synthRef.current.triggerAttackRelease(event.note, event.duration, time)
    }, events)

    // Setup transport
    Tone.Transport.cancel()
    Tone.Transport.position = 0
    
    partRef.current.start(0)
    Tone.Transport.start()
    setIsPlaying(true)

    // Update current time
    const duration = Math.max(...notes.map(n => n.end))
    const interval = setInterval(() => {
      const currentPos = Tone.Transport.seconds
      setCurrentTime(currentPos)
      
      if (currentPos >= duration) {
        clearInterval(interval)
        Tone.Transport.stop()
        setIsPlaying(false)
        setCurrentTime(0)
      }
    }, 100)
  }

  const totalDuration = notes.length > 0 
    ? Math.max(...notes.map(n => n.end)) 
    : 0

  return (
    <div className="audio-player">
      <h3>Playback</h3>
      
      <div className="player-controls">
        <button onClick={handlePlay} className="play-btn">
          {isPlaying ? '⏸️ Pause' : '▶️ Play'}
        </button>
        
        <div className="playback-info">
          <span className="time">
            {currentTime.toFixed(1)}s / {totalDuration.toFixed(1)}s
          </span>
          <span className="tempo">
            Tempo: {tempo} BPM
          </span>
        </div>
      </div>

      <div className="progress-bar">
        <div 
          className="progress-fill"
          style={{ width: `${(currentTime / totalDuration) * 100}%` }}
        ></div>
      </div>

      <div className="player-info">
        <p>🎹 Using piano synthesizer</p>
        <p>📝 {notes.length} notes</p>
      </div>
    </div>
  )
}

export default AudioPlayer
