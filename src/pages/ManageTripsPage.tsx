import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { format, parseISO } from 'date-fns'
import { sortTripsChronologically } from '../lib/dates'
import { useAppStore } from '../store/appStore'
import { ConfirmDialog } from '../components/ConfirmDialog'

type Draft = { name: string; startDate: string; endDate: string }

function formatSpan(start: string, end: string): string {
  const a = parseISO(`${start}T12:00:00`)
  const b = parseISO(`${end}T12:00:00`)
  return `${format(a, 'd MMM yyyy')} – ${format(b, 'd MMM yyyy')}`
}

export function ManageTripsPage() {
  const trips = useAppStore((s) => s.trips)
  const updateTripName = useAppStore((s) => s.updateTripName)
  const applyTripDateRange = useAppStore((s) => s.applyTripDateRange)
  const previewRangeLoss = useAppStore((s) => s.previewRangeLoss)
  const deleteTrip = useAppStore((s) => s.deleteTrip)

  const ordered = useMemo(() => sortTripsChronologically(trips), [trips])
  const [drafts, setDrafts] = useState<Record<string, Draft>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [pendingShrink, setPendingShrink] = useState<{
    tripId: string
    draft: Draft
  } | null>(null)

  function rowDraft(tripId: string): Draft {
    const t = trips.find((x) => x.id === tripId)
    if (!t) return { name: '', startDate: '', endDate: '' }
    return drafts[tripId] ?? { name: t.name, startDate: t.startDate, endDate: t.endDate }
  }

  function setDraft(tripId: string, part: Partial<Draft>) {
    setDrafts((d) => {
      const t = trips.find((x) => x.id === tripId)
      const base: Draft = d[tripId] ?? {
        name: t?.name ?? '',
        startDate: t?.startDate ?? '',
        endDate: t?.endDate ?? '',
      }
      return { ...d, [tripId]: { ...base, ...part } }
    })
    setErrors((e) => ({ ...e, [tripId]: '' }))
  }

  function trySave(tripId: string) {
    const d = rowDraft(tripId)
    if (!d.startDate || !d.endDate) {
      setErrors((e) => ({ ...e, [tripId]: 'Start and end dates are required.' }))
      return
    }
    if (d.endDate < d.startDate) {
      setErrors((e) => ({ ...e, [tripId]: 'End must be on or after start.' }))
      return
    }
    const loss = previewRangeLoss(tripId, d.startDate, d.endDate)
    if (loss.length > 0) {
      setPendingShrink({ tripId, draft: d })
      return
    }
    updateTripName(tripId, d.name)
    applyTripDateRange(tripId, d.startDate, d.endDate)
    setDrafts((prev) => ({ ...prev, [tripId]: { ...d } }))
  }

  function confirmShrinkSave() {
    if (!pendingShrink) return
    const { tripId, draft: d } = pendingShrink
    updateTripName(tripId, d.name)
    applyTripDateRange(tripId, d.startDate, d.endDate)
    setDrafts((prev) => ({ ...prev, [tripId]: { ...d } }))
    setPendingShrink(null)
  }

  const deleteTripMeta = trips.find((t) => t.id === deleteId)

  return (
    <div className="page managePage">
      <header className="pageHeader noPrint">
        <Link to="/" className="linkBack">
          ← Back to itinerary
        </Link>
        <h1>Manage trips</h1>
        <p className="pageLead">Edit names and dates, or delete a trip. Shorter date ranges may remove days (you will be warned).</p>
      </header>

      <ul className="manageList">
        {ordered.map((t) => {
          const d = rowDraft(t.id)
          return (
            <li key={t.id} className="manageCard">
              <div className="manageCardFields">
                <label className="field">
                  <span>Name</span>
                  <input value={d.name} onChange={(e) => setDraft(t.id, { name: e.target.value })} />
                </label>
                <div className="fieldRow">
                  <label className="field">
                    <span>Start</span>
                    <input
                      type="date"
                      value={d.startDate}
                      onChange={(e) => setDraft(t.id, { startDate: e.target.value })}
                    />
                  </label>
                  <label className="field">
                    <span>End</span>
                    <input type="date" value={d.endDate} onChange={(e) => setDraft(t.id, { endDate: e.target.value })} />
                  </label>
                </div>
                {errors[t.id] ? <p className="fieldError">{errors[t.id]}</p> : null}
                <p className="manageMeta">Saved range: {formatSpan(t.startDate, t.endDate)}</p>
              </div>
              <div className="manageCardActions noPrint">
                <button type="button" className="btnPrimary" onClick={() => trySave(t.id)}>
                  Save
                </button>
                <button type="button" className="btnDanger" onClick={() => setDeleteId(t.id)}>
                  Delete
                </button>
              </div>
            </li>
          )
        })}
      </ul>

      {ordered.length === 0 ? <p className="emptyHint">No trips yet. Go back and create one.</p> : null}

      {pendingShrink ? (
        <ConfirmDialog
          title="Remove days outside new range?"
          message={`${previewRangeLoss(pendingShrink.tripId, pendingShrink.draft.startDate, pendingShrink.draft.endDate).length} day(s) with notes or travel will be removed.`}
          confirmLabel="Save and remove"
          onConfirm={confirmShrinkSave}
          onCancel={() => setPendingShrink(null)}
        />
      ) : null}

      {deleteId && deleteTripMeta ? (
        <ConfirmDialog
          title="Delete trip?"
          message={`Delete “${deleteTripMeta.name}” (${formatSpan(deleteTripMeta.startDate, deleteTripMeta.endDate)})? This cannot be undone.`}
          confirmLabel="Delete trip"
          onConfirm={() => {
            deleteTrip(deleteId)
            setDeleteId(null)
          }}
          onCancel={() => setDeleteId(null)}
        />
      ) : null}
    </div>
  )
}
