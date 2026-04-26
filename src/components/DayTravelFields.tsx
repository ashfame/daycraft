import type { DayEntry, TravelMode } from '../types'

const MODES: TravelMode[] = ['flight', 'train', 'car', 'ferry', 'other']

type Props = {
  day: DayEntry
  onChange: (patch: { travel: Partial<DayEntry['travel']> } | { notes: string }) => void
  compact?: boolean
}

export function DayTravelFields({ day, onChange, compact }: Props) {
  const t = day.travel
  return (
    <div className={`dayTravel ${compact ? 'dayTravelCompact' : ''}`}>
      <label className="check">
        <input
          type="checkbox"
          checked={t.enabled}
          onChange={(e) => onChange({ travel: { enabled: e.target.checked } })}
        />
        <span>Travel</span>
      </label>
      {t.enabled ? (
        <>
          <label className="fieldInline">
            <span>Type</span>
            <select
              value={t.mode ?? 'flight'}
              onChange={(e) => onChange({ travel: { mode: e.target.value as TravelMode } })}
            >
              {MODES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </label>
          <label className="fieldInline">
            <span>Label</span>
            <input
              type="text"
              value={t.label ?? ''}
              placeholder="e.g. SFO → NRT"
              onChange={(e) => onChange({ travel: { label: e.target.value } })}
            />
          </label>
          <div className="fieldRow">
            <label className="fieldInline">
              <span>Depart</span>
              <input
                type="time"
                value={t.departureTime ?? ''}
                onChange={(e) => onChange({ travel: { departureTime: e.target.value } })}
              />
            </label>
            <label className="fieldInline">
              <span>Arrive</span>
              <input
                type="time"
                value={t.arrivalTime ?? ''}
                onChange={(e) => onChange({ travel: { arrivalTime: e.target.value } })}
              />
            </label>
          </div>
        </>
      ) : null}
    </div>
  )
}
