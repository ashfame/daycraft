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
import { format } from 'date-fns'
import { daysDisplayOrder, parseDateOnly } from '../lib/dates'
import { useAppStore } from '../store/appStore'
import type { DayEntry, Trip } from '../types'
import { DayTravelFields } from './DayTravelFields'

function SortableDayCard({
  tripId,
  day,
  dayIndex,
}: {
  tripId: string
  day: DayEntry
  dayIndex: number
}) {
  const updateDay = useAppStore((s) => s.updateDay)
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: day.id })
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }
  const line1 = format(parseDateOnly(day.date), 'EEE, d MMM yyyy')
  const line2 = `Day ${dayIndex + 1}`

  return (
    <article ref={setNodeRef} style={style} className={`dayCard ${isDragging ? 'isDragging' : ''}`}>
      <div className="dayCardHead">
        <button type="button" className="dragHandle" aria-label="Drag to reorder" {...attributes} {...listeners}>
          ⋮⋮
        </button>
        <div className="dayCardTitles">
          <div className="dayCardLine1">{line1}</div>
          <div className="dayCardLine2">{line2}</div>
        </div>
      </div>
      <textarea
        className="dayNotes"
        placeholder="Plans, lodging, links…"
        value={day.notes}
        onChange={(e) => updateDay(tripId, day.id, { notes: e.target.value })}
        rows={5}
      />
      <DayTravelFields day={day} onChange={(p) => updateDay(tripId, day.id, p)} compact />
    </article>
  )
}

export function HorizontalItinerary({ trip }: { trip: Trip }) {
  const reorderDays = useAppStore((s) => s.reorderDays)
  const ordered = useMemo(() => daysDisplayOrder(trip.days), [trip.days])
  const ids = useMemo(() => ordered.map((d) => d.id), [ordered])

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

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={ids} strategy={horizontalListSortingStrategy}>
        <div className="horizontalStrip noPrint">
          {ordered.map((day, i) => (
            <SortableDayCard key={day.id} tripId={trip.id} day={day} dayIndex={i} />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  )
}
