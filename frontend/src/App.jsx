import { useState } from 'react'
import FileUpload from './components/FileUpload'
import SheetMusicViewer from './components/SheetMusicViewer'
import AudioPlayer from './components/AudioPlayer'
import './App.css'

function App() {
  const [transcriptionData, setTranscriptionData] = useState(null)
  const [selectedLevel, setSelectedLevel] = useState('beginner')
  const [isProcessing, setIsProcessing] = useState(false)

  const handleTranscriptionComplete = (data) => {
    setTranscriptionData(data)
    setIsProcessing(false)
  }

  const handleProcessingStart = () => {
    setIsProcessing(true)
    setTranscriptionData(null)
  }

  const levels = ['beginner', 'intermediate', 'advanced']

  return (
    <div className="app">
      <header className="app-header">
        <h1>🎵 MusicMaster</h1>
        <p>Convert Audio to Sheet Music</p>
      </header>

      <main className="app-main">
        <FileUpload 
          onTranscriptionComplete={handleTranscriptionComplete}
          onProcessingStart={handleProcessingStart}
        />

        {isProcessing && (
          <div className="processing">
            <div className="spinner"></div>
            <p>Processing your audio file...</p>
            <small>This may take 30-60 seconds</small>
          </div>
        )}

        {transcriptionData && (
          <>
            <div className="level-selector">
              <h3>Select Complexity Level:</h3>
              <div className="level-buttons">
                {levels.map(level => (
                  <button
                    key={level}
                    className={`level-btn ${selectedLevel === level ? 'active' : ''}`}
                    onClick={() => setSelectedLevel(level)}
                  >
                    {level.charAt(0).toUpperCase() + level.slice(1)}
                  </button>
                ))}
              </div>
              {transcriptionData.levels[selectedLevel] && (
                <p className="level-description">
                  {transcriptionData.levels[selectedLevel].description}
                </p>
              )}
            </div>

            <SheetMusicViewer 
              notes={transcriptionData.levels[selectedLevel]?.notes || []}
              level={selectedLevel}
            />

            <AudioPlayer 
              notes={transcriptionData.levels[selectedLevel]?.notes || []}
              tempo={transcriptionData.levels[selectedLevel]?.tempo || 120}
            />
          </>
        )}
      </main>

      <footer className="app-footer">
        <p>Built with React, FastAPI, and Basic Pitch</p>
      </footer>
    </div>
  )
}

export default App
