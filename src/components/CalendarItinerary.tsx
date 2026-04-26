import { useMemo } from 'react'
import {
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  SortableContext,
  horizontalListSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { addDays, format } from 'date-fns'
import {
  dateInWeek,
  daysDisplayOrder,
  eachWeekRowStarts,
  parseDateOnly,
  weekBoundsMondayFirst,
} from '../lib/dates'
import { useAppStore } from '../store/appStore'
import type { DayEntry, Trip } from '../types'
import { DayTravelFields } from './DayTravelFields'

function SortableDayColumn({
  tripId,
  day,
  dayIndex,
  weekStarts,
}: {
  tripId: string
  day: DayEntry
  dayIndex: number
  weekStarts: Date[]
}) {
  const updateDay = useAppStore((s) => s.updateDay)
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: day.id })
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div ref={setNodeRef} style={style} className={`calCol ${isDragging ? 'isDragging' : ''}`}>
      <div className="calColHead">
        <button type="button" className="dragHandle" aria-label="Drag to reorder" {...attributes} {...listeners}>
          ⋮⋮
        </button>
        <span>Day {dayIndex + 1}</span>
      </div>
      {weekStarts.map((weekStart) => {
        const inWeek = dateInWeek(weekStart, day.date)
        return (
          <div key={weekStart.toISOString()} className="calCell">
            {inWeek ? (
              <>
                <div className="calCellDate">{format(parseDateOnly(day.date), 'EEE, d MMM yyyy')}</div>
                <textarea
                  className="dayNotes calNotes"
                  placeholder="Plans…"
                  value={day.notes}
                  onChange={(e) => updateDay(tripId, day.id, { notes: e.target.value })}
                  rows={4}
                />
                <DayTravelFields day={day} onChange={(p) => updateDay(tripId, day.id, p)} compact />
              </>
            ) : null}
          </div>
        )
      })}
    </div>
  )
}

export function CalendarItinerary({ trip }: { trip: Trip }) {
  const reorderDays = useAppStore((s) => s.reorderDays)
  const ordered = useMemo(() => daysDisplayOrder(trip.days), [trip.days])
  const ids = useMemo(() => ordered.map((d) => d.id), [ordered])

  const weekStarts = useMemo(() => {
    if (ordered.length === 0) return []
    const dates = ordered.map((d) => d.date).sort()
    const min = dates[0]
    const max = dates[dates.length - 1]
    const { gridStart, gridEnd } = weekBoundsMondayFirst(min, max)
    return eachWeekRowStarts(gridStart, gridEnd)
  }, [ordered])

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  function onDragEnd(e: DragEndEvent) {
    const { active, over } = e
    if (!over || active.id === over.id) return
    const oldIndex = ids.indexOf(String(active.id))
    const newIndex = ids.indexOf(String(over.id))
    if (oldIndex < 0 || newIndex < 0) return
    reorderDays(trip.id, oldIndex, newIndex)
  }

  if (ordered.length === 0) return <p className="emptyHint">No days in this trip.</p>

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={ids} strategy={horizontalListSortingStrategy}>
        <div className="calendarScroll noPrint">
          <div className="calFlex">
            <div className="calWeekAxis">
              <div className="calCorner">Week</div>
              {weekStarts.map((ws) => {
                const we = addDays(ws, 6)
                return (
                  <div key={ws.toISOString()} className="calRowLabel">
                    {format(ws, 'EEE d MMM')} – {format(we, 'EEE d MMM yyyy')}
                  </div>
                )
              })}
            </div>
            {ordered.map((d, i) => (
              <SortableDayColumn key={d.id} tripId={trip.id} day={d} dayIndex={i} weekStarts={weekStarts} />
            ))}
          </div>
        </div>
      </SortableContext>
    </DndContext>
  )
}
