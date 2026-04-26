import { useState } from 'react'
import { format, parseISO } from 'date-fns'
import { getActiveTrip, useAppStore } from '../store/appStore'
import { ConfirmDialog } from './ConfirmDialog'

function formatSpan(start: string, end: string): string {
  const a = parseISO(`${start}T12:00:00`)
  const b = parseISO(`${end}T12:00:00`)
  return `${format(a, 'EEE d MMM yyyy')} → ${format(b, 'EEE d MMM yyyy')}`
}

export function TripHeader() {
  const trips = useAppStore((s) => s.trips)
  const activeTripId = useAppStore((s) => s.activeTripId)
  const updateTripName = useAppStore((s) => s.updateTripName)
  const applyTripDateRange = useAppStore((s) => s.applyTripDateRange)
  const previewRangeLoss = useAppStore((s) => s.previewRangeLoss)

  const trip = getActiveTrip(trips, activeTripId)
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [error, setError] = useState('')
  const [pendingRange, setPendingRange] = useState<{ start: string; end: string } | null>(null)

  if (!trip) return null

  const t = trip

  function saveRangeAndName(nextName: string, nextStart: string, nextEnd: string) {
    setError('')
    if (!nextStart || !nextEnd) {
      setError('Dates are required.')
      return
    }
    if (nextEnd < nextStart) {
      setError('End must be on or after start.')
      return
    }
    const loss = previewRangeLoss(t.id, nextStart, nextEnd)
    if (loss.length > 0) {
      setPendingRange({ start: nextStart, end: nextEnd })
      return
    }
    updateTripName(t.id, nextName)
    applyTripDateRange(t.id, nextStart, nextEnd)
    setOpen(false)
  }

  function confirmShrink() {
    if (!pendingRange) return
    updateTripName(t.id, name)
    applyTripDateRange(t.id, pendingRange.start, pendingRange.end)
    setPendingRange(null)
    setOpen(false)
  }

  return (
    <>
      <header className="tripHeader">
        <button
          type="button"
          className="tripHeaderClick"
          onClick={() => {
            setName(t.name)
            setStart(t.startDate)
            setEnd(t.endDate)
            setError('')
            setOpen(true)
          }}
          title="Edit trip"
        >
          <h1 className="tripHeaderTitle">{t.name}</h1>
          <p className="tripHeaderDates">{formatSpan(t.startDate, t.endDate)}</p>
          <span className="tripHeaderHint">Click to edit name & dates</span>
        </button>
      </header>
      {open ? (
        <div className="dialogOverlay" role="presentation" onClick={() => setOpen(false)}>
          <div
            className="dialogPanel dialogPanelNarrow"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-trip-h"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="edit-trip-h">Edit trip</h2>
            <label className="field">
              <span>Name</span>
              <input value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            <div className="fieldRow">
              <label className="field">
                <span>Start</span>
                <input type="date" value={start} onChange={(e) => setStart(e.target.value)} />
              </label>
              <label className="field">
                <span>End</span>
                <input type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
              </label>
            </div>
            {error ? <p className="fieldError">{error}</p> : null}
            <div className="dialogActions">
              <button type="button" className="btnSecondary" onClick={() => setOpen(false)}>
                Cancel
              </button>
              <button type="button" className="btnPrimary" onClick={() => saveRangeAndName(name, start, end)}>
                Save
              </button>
            </div>
          </div>
        </div>
      ) : null}
      {pendingRange ? (
        <ConfirmDialog
          title="Shrink trip dates?"
          message={`${previewRangeLoss(t.id, pendingRange.start, pendingRange.end).length} day(s) with notes or travel will be removed. This cannot be undone.`}
          confirmLabel="Remove those days"
          onConfirm={confirmShrink}
          onCancel={() => setPendingRange(null)}
        />
      ) : null}
    </>
  )
}
