import { useState } from 'react'
import axios from 'axios'
import './FileUpload.css'

const API_URL = 'http://localhost:8000'

function FileUpload({ onTranscriptionComplete, onProcessingStart }) {
  const [selectedFile, setSelectedFile] = useState(null)
  const [instrument, setInstrument] = useState('piano')
  const [error, setError] = useState(null)

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      // Validate file type
      const validTypes = ['audio/mpeg', 'audio/wav', 'audio/mp3', 'audio/x-wav']
      if (!validTypes.includes(file.type) && !file.name.match(/\.(mp3|wav)$/i)) {
        setError('Please select an MP3 or WAV file')
        return
      }
      setSelectedFile(file)
      setError(null)
    }
  }

  const handleUpload = async () => {
    if (!selectedFile) {
      setError('Please select a file first')
      return
    }

    onProcessingStart()
    setError(null)

    const formData = new FormData()
    formData.append('file', selectedFile)
    formData.append('instrument', instrument)

    try {
      const response = await axios.post(`${API_URL}/transcribe`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 120000, // 2 minute timeout
      })

      if (response.data.success) {
        onTranscriptionComplete(response.data)
      } else {
        setError('Transcription failed. Please try again.')
      }
    } catch (err) {
      console.error('Upload error:', err)
      setError(err.response?.data?.detail || 'Failed to process file. Make sure the backend is running.')
      onTranscriptionComplete(null)
    }
  }

  return (
    <div className="file-upload">
      <div className="upload-card">
        <h2>Upload Audio File</h2>
        
        <div className="upload-area">
          <input
            type="file"
            id="file-input"
            accept=".mp3,.wav,audio/mpeg,audio/wav"
            onChange={handleFileChange}
            className="file-input"
          />
          <label htmlFor="file-input" className="file-label">
            <span className="upload-icon">📁</span>
            <span className="upload-text">
              {selectedFile ? selectedFile.name : 'Choose an audio file (MP3 or WAV)'}
            </span>
          </label>
        </div>

        <div className="instrument-select">
          <label htmlFor="instrument">Instrument:</label>
          <select
            id="instrument"
            value={instrument}
            onChange={(e) => setInstrument(e.target.value)}
          >
            <option value="piano">Piano</option>
            {/* More instruments coming soon */}
          </select>
        </div>

        <button 
          onClick={handleUpload}
          disabled={!selectedFile}
          className="upload-btn"
        >
          Convert to Sheet Music
        </button>

        {error && (
          <div className="error-message">
            ⚠️ {error}
          </div>
        )}

        <div className="upload-tips">
          <h4>Tips for best results:</h4>
          <ul>
            <li>Use clear, well-recorded audio</li>
            <li>Piano or single-instrument works best</li>
            <li>Shorter clips process faster (30-60 seconds)</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

export default FileUpload
