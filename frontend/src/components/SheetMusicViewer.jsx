import { useEffect, useRef } from 'react'
import Vex from 'vexflow'
import './SheetMusicViewer.css'

const { Renderer, Stave, StaveNote, Voice, Formatter, Accidental } = Vex.Flow

function SheetMusicViewer({ notes, level }) {
  const containerRef = useRef(null)

  useEffect(() => {
    if (!notes || notes.length === 0) return

    // Clear previous content
    if (containerRef.current) {
      containerRef.current.innerHTML = ''
    }

    try {
      renderSheetMusic(notes)
    } catch (error) {
      console.error('Error rendering sheet music:', error)
    }
  }, [notes, level])

  const midiToNote = (midiNumber) => {
    const noteNames = ['c', 'c#', 'd', 'd#', 'e', 'f', 'f#', 'g', 'g#', 'a', 'a#', 'b']
    const octave = Math.floor(midiNumber / 12) - 1
    const noteName = noteNames[midiNumber % 12]
    return { note: noteName.replace('#', ''), octave, accidental: noteName.includes('#') ? '#' : null }
  }

  const durationToVexFlow = (duration) => {
    // Simple duration mapping (can be improved)
    if (duration <= 0.2) return 'q' // Quarter note
    if (duration <= 0.4) return 'q' // Quarter note
    if (duration <= 0.6) return 'h' // Half note
    return 'h' // Half note
  }

  const renderSheetMusic = (notes) => {
    const width = containerRef.current.clientWidth
    const height = 200

    const renderer = new Renderer(containerRef.current, Renderer.Backends.SVG)
    renderer.resize(width, height)
    const context = renderer.getContext()

    const stave = new Stave(10, 40, width - 20)
    stave.addClef('treble').addTimeSignature('4/4')
    stave.setContext(context).draw()

    // Convert MIDI notes to VexFlow format (simplified - take first few notes)
    const maxNotes = 16
    const vexNotes = notes.slice(0, maxNotes).map((note) => {
      const { note: noteName, octave, accidental } = midiToNote(note.pitch)
      const duration = durationToVexFlow(note.duration)
      
      const staveNote = new StaveNote({
        keys: [`${noteName}/${octave}`],
        duration: duration,
      })

      if (accidental) {
        staveNote.addAccidental(0, new Accidental(accidental))
      }

      return staveNote
    })

    if (vexNotes.length === 0) {
      return
    }

    // Create a voice and add notes
    const voice = new Voice({ num_beats: 4, beat_value: 4 })
    voice.addTickables(vexNotes)

    // Format and render
    new Formatter().joinVoices([voice]).format([voice], width - 40)
    voice.draw(context, stave)
  }

  return (
    <div className="sheet-music-viewer">
      <h3>Sheet Music - {level.charAt(0).toUpperCase() + level.slice(1)} Level</h3>
      <div ref={containerRef} className="sheet-music-container"></div>
      {notes.length === 0 && (
        <p className="no-notes">No notes to display</p>
      )}
      {notes.length > 16 && (
        <p className="note-info">Showing first 16 notes (full version coming soon)</p>
      )}
    </div>
  )
}

export default SheetMusicViewer
