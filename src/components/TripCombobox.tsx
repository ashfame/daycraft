import { useEffect, useId, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { format, parseISO } from 'date-fns'
import { sortTripsChronologically } from '../lib/dates'
import { getActiveTrip, useAppStore } from '../store/appStore'

function formatSpan(start: string, end: string): string {
  const a = parseISO(`${start}T12:00:00`)
  const b = parseISO(`${end}T12:00:00`)
  return `${format(a, 'd MMM yyyy')} – ${format(b, 'd MMM yyyy')}`
}

export function TripCombobox() {
  const navigate = useNavigate()
  const trips = useAppStore((s) => s.trips)
  const activeTripId = useAppStore((s) => s.activeTripId)
  const setActiveTripId = useAppStore((s) => s.setActiveTripId)
  const listId = useId()
  const [open, setOpen] = useState(false)
  const [highlight, setHighlight] = useState(0)
  const btnRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  const ordered = sortTripsChronologically(trips)
  const active = getActiveTrip(trips, activeTripId)
  const label = active
    ? `${active.name} · ${formatSpan(active.startDate, active.endDate)}`
    : trips.length === 0
      ? 'No trips yet'
      : 'Select a trip'

  const rows = ordered.length
    ? ordered.map((t) => ({ type: 'trip' as const, trip: t }))
    : []
  const totalItems = rows.length + 1

  useEffect(() => {
    if (!open) return
    function onDoc(e: MouseEvent) {
      const t = e.target as Node
      if (menuRef.current?.contains(t) || btnRef.current?.contains(t)) return
      setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [open])

  function selectIndex(i: number) {
    if (i < rows.length) {
      const trip = rows[i].trip
      setActiveTripId(trip.id)
      setOpen(false)
      btnRef.current?.focus()
      return
    }
    if (i === rows.length) {
      setOpen(false)
      navigate('/manage-trips')
      btnRef.current?.focus()
    }
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (!open) return
    if (e.key === 'Escape') {
      e.preventDefault()
      setOpen(false)
      btnRef.current?.focus()
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHighlight((h) => Math.min(h + 1, totalItems - 1))
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlight((h) => Math.max(h - 1, 0))
    }
    if (e.key === 'Enter') {
      e.preventDefault()
      selectIndex(highlight)
    }
  }

  return (
    <div className="tripCombo" onKeyDown={onKeyDown}>
      <button
        ref={btnRef}
        type="button"
        className="tripComboButton"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={() => {
          if (open) {
            setOpen(false)
          } else {
            setHighlight(0)
            setOpen(true)
          }
        }}
      >
        <span className="tripComboLabel">{label}</span>
        <span className="tripComboChevron" aria-hidden>
          ▾
        </span>
      </button>
      {open ? (
        <div ref={menuRef} id={listId} className="tripComboMenu" role="listbox" aria-label="Trips">
          {rows.length === 0 ? (
            <div className="tripComboEmpty" role="presentation">
              Create a trip with “New trip”
            </div>
          ) : (
            rows.map((row, i) => (
              <button
                key={row.trip.id}
                type="button"
                role="option"
                aria-selected={row.trip.id === activeTripId}
                className={`tripComboOption ${i === highlight ? 'isHighlight' : ''}`}
                onMouseEnter={() => setHighlight(i)}
                onClick={() => selectIndex(i)}
              >
                <span className="tripComboName">{row.trip.name}</span>
                <span className="tripComboSub">{formatSpan(row.trip.startDate, row.trip.endDate)}</span>
              </button>
            ))
          )}
          <div className="tripComboDivider" role="presentation" />
          <button
            type="button"
            role="option"
            className={`tripComboManage ${highlight === rows.length ? 'isHighlight' : ''}`}
            onMouseEnter={() => setHighlight(rows.length)}
            onClick={() => selectIndex(rows.length)}
          >
            Manage trips…
          </button>
        </div>
      ) : null}
    </div>
  )
}
