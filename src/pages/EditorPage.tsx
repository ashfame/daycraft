import { useState } from 'react'
import { format, parseISO } from 'date-fns'
import { daysDisplayOrder } from '../lib/dates'
import { getActiveTrip, useAppStore } from '../store/appStore'
import { CalendarItinerary } from '../components/CalendarItinerary'
import { HorizontalItinerary } from '../components/HorizontalItinerary'
import { NewTripModal } from '../components/NewTripModal'
import { TripCombobox } from '../components/TripCombobox'
import { TripHeader } from '../components/TripHeader'

function PrintItinerary({ tripId }: { tripId: string }) {
  const trip = useAppStore((s) => s.trips.find((t) => t.id === tripId))
  if (!trip) return null
  const ordered = daysDisplayOrder(trip.days)
  return (
    <section className="printOnly" aria-hidden>
      <h1>{trip.name}</h1>
      <p className="printDates">
        {format(parseISO(`${trip.startDate}T12:00:00`), 'd MMM yyyy')} –{' '}
        {format(parseISO(`${trip.endDate}T12:00:00`), 'd MMM yyyy')}
      </p>
      <ol className="printDays">
        {ordered.map((d, i) => (
          <li key={d.id}>
            <strong>
              Day {i + 1} — {format(parseISO(`${d.date}T12:00:00`), 'EEE, d MMM yyyy')}
            </strong>
            {d.notes.trim() ? <p className="printNotes">{d.notes}</p> : null}
            {d.travel.enabled ? (
              <p className="printTravel">
                Travel: {d.travel.mode ?? '—'}
                {d.travel.label ? ` (${d.travel.label})` : ''}
                {d.travel.departureTime || d.travel.arrivalTime
                  ? ` · depart ${d.travel.departureTime ?? '—'} arrive ${d.travel.arrivalTime ?? '—'}`
                  : ''}
              </p>
            ) : null}
          </li>
        ))}
      </ol>
    </section>
  )
}

export function EditorPage() {
  const trips = useAppStore((s) => s.trips)
  const activeTripId = useAppStore((s) => s.activeTripId)
  const setLayoutMode = useAppStore((s) => s.setLayoutMode)
  const trip = getActiveTrip(trips, activeTripId)
  const [newOpen, setNewOpen] = useState(trips.length === 0)

  function printItinerary() {
    window.print()
  }

  return (
    <div className="page editorPage">
      <div className="toolbar noPrint">
        <TripCombobox />
        <button type="button" className="btnPrimary" onClick={() => setNewOpen(true)}>
          New trip
        </button>
        {trip ? (
          <>
            <div className="toolbarSpacer" />
            <div className="layoutToggle" role="group" aria-label="Layout">
              <button
                type="button"
                className={trip.layoutMode === 'horizontal' ? 'isActive' : ''}
                onClick={() => setLayoutMode(trip.id, 'horizontal')}
              >
                Horizontal
              </button>
              <button
                type="button"
                className={trip.layoutMode === 'calendar' ? 'isActive' : ''}
                onClick={() => setLayoutMode(trip.id, 'calendar')}
              >
                Calendar
              </button>
            </div>
            <button type="button" className="btnSecondary" onClick={printItinerary}>
              Print
            </button>
          </>
        ) : null}
      </div>

      {trip ? (
        <>
          <TripHeader />
          {trip.layoutMode === 'horizontal' ? (
            <HorizontalItinerary trip={trip} />
          ) : (
            <CalendarItinerary trip={trip} />
          )}
          <PrintItinerary tripId={trip.id} />
        </>
      ) : (
        <div className="emptyState noPrint">
          <p>No trip selected.</p>
          {trips.length === 0 ? (
            <button type="button" className="btnPrimary" onClick={() => setNewOpen(true)}>
              Create your first trip
            </button>
          ) : null}
        </div>
      )}

      <NewTripModal open={newOpen} onClose={() => setNewOpen(false)} />
    </div>
  )
}
