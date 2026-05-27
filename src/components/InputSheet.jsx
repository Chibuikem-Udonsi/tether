import { useState, useRef, useEffect } from 'react'

const TAGS = ['project', 'study', 'errand', 'family', 'media']

const TAG_COLORS = {
  project: 'chip-green',
  study:   'chip-blue',
  errand:  'chip-red',
  family:  'chip-amber',
  media:   'chip-purple',
}

export default function InputSheet({
  open, onClose, onSubmit,
  label, placeholder, submitLabel,
  showTags = false,
  multiline = false,
  showVoice = true,
}) {
  const [value, setValue]       = useState('')
  const [selectedTag, setSelectedTag] = useState(null)
  const [isListening, setIsListening] = useState(false)
  const inputRef = useRef(null)

  // Auto-focus when sheet opens
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 100)
      setValue('')
      setSelectedTag(null)
    }
  }, [open])

  function handleSubmit() {
    if (!value.trim()) return
    onSubmit(value.trim(), selectedTag)
    setValue('')
    setSelectedTag(null)
    onClose()
  }

  function handleVoice() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) return
    const r = new SR()
    r.lang = 'en-US'
    r.interimResults = false
    r.onstart  = () => setIsListening(true)
    r.onend    = () => setIsListening(false)
    r.onerror  = () => setIsListening(false)
    r.onresult = (e) => {
      const transcript = e.results[0][0].transcript
      setValue(prev => prev ? prev + ' ' + transcript : transcript)
    }
    r.start()
  }

  const speechSupported = typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)

  if (!open) return null

  return (
    <div
      className="sheet-backdrop"
      onClick={onClose}
    >
      <div
        className="input-sheet"
        onClick={e => e.stopPropagation()}
      >
        <div className="sheet-handle" />

        {label && <p className="sheet-label">{label}</p>}

        {multiline ? (
          <textarea
            ref={inputRef}
            className="sheet-textarea"
            placeholder={placeholder}
            value={value}
            onChange={e => setValue(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Escape') onClose()
            }}
            rows={3}
          />
        ) : (
          <input
            ref={inputRef}
            className="sheet-input-field"
            placeholder={placeholder}
            value={value}
            onChange={e => setValue(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') handleSubmit()
              if (e.key === 'Escape') onClose()
            }}
          />
        )}

        {showTags && (
          <div className="chips-row">
            {TAGS.map(tag => (
              <button
                key={tag}
                className={`chip ${selectedTag === tag ? TAG_COLORS[tag] + ' selected' : ''}`}
                onClick={() => setSelectedTag(prev => prev === tag ? null : tag)}
              >
                {tag}
              </button>
            ))}
          </div>
        )}

        {showVoice && speechSupported && (
          <div className="sheet-voice-row">
            <button
              className={`sheet-voice-btn ${isListening ? 'listening' : ''}`}
              onClick={handleVoice}
            >
              <span className="voice-dot" />
              {isListening ? 'listening...' : 'speak instead'}
            </button>
            {multiline && (
              <span className="char-count">{value.length} / 280</span>
            )}
          </div>
        )}

        <div className="sheet-actions">
          <button className="sheet-cancel-btn" onClick={onClose}>✕</button>
          <button
            className="sheet-submit-btn"
            onClick={handleSubmit}
            disabled={!value.trim()}
          >
            {submitLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
