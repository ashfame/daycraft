import { useState } from 'react'
import { useAppStore } from '../store/appStore'

type Props = {
  open: boolean
  onClose: () => void
}

export function NewTripModal({ open, onClose }: Props) {
  const createTrip = useAppStore((s) => s.createTrip)
  const [name, setName] = useState('')
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [error, setError] = useState('')

  if (!open) return null

  function submit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!start || !end) {
      setError('Please choose start and end dates.')
      return
    }
    if (end < start) {
      setError('End date must be on or after the start date.')
      return
    }
    createTrip(name.trim() || 'Untitled trip', start, end)
    setName('')
    setStart('')
    setEnd('')
    onClose()
  }

  return (
    <div className="dialogOverlay" role="presentation" onClick={onClose}>
      <div
        className="dialogPanel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-trip-title"
        onClick={(ev) => ev.stopPropagation()}
      >
        <h2 id="new-trip-title">New trip</h2>
        <form onSubmit={submit}>
          <label className="field">
            <span>Trip name</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Japan spring"
              autoFocus
            />
          </label>
          <div className="fieldRow">
            <label className="field">
              <span>Start</span>
              <input type="date" value={start} onChange={(e) => setStart(e.target.value)} required />
            </label>
            <label className="field">
              <span>End</span>
              <input type="date" value={end} onChange={(e) => setEnd(e.target.value)} required />
            </label>
          </div>
          {error ? <p className="fieldError">{error}</p> : null}
          <div className="dialogActions">
            <button type="button" className="btnSecondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btnPrimary">
              Create trip
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
