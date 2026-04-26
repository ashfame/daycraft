import { addDays, eachDayOfInterval, endOfWeek, format, parseISO, startOfWeek } from 'date-fns'
import type { DayEntry } from '../types'

/** Parse YYYY-MM-DD at local noon to avoid DST edge cases */
export function parseDateOnly(iso: string): Date {
  return parseISO(`${iso}T12:00:00`)
}

export function formatDateOnly(d: Date): string {
  return format(d, 'yyyy-MM-dd')
}

export function datesInRangeInclusive(start: string, end: string): string[] {
  const a = parseDateOnly(start)
  const b = parseDateOnly(end)
  if (b < a) return []
  return eachDayOfInterval({ start: a, end: b }).map(formatDateOnly)
}

export function dayHasContent(d: DayEntry): boolean {
  if (d.notes.trim()) return true
  const t = d.travel
  if (!t.enabled) return false
  return Boolean(
    t.mode ||
      (t.departureTime && t.departureTime.trim()) ||
      (t.arrivalTime && t.arrivalTime.trim()) ||
      (t.label && t.label.trim()),
  )
}

export function newDayEntry(date: string, order: number): DayEntry {
  return {
    id: crypto.randomUUID(),
    date,
    notes: '',
    travel: { enabled: false },
    order,
  }
}

export function buildDaysForRange(start: string, end: string): DayEntry[] {
  const list = datesInRangeInclusive(start, end)
  return list.map((date, i) => newDayEntry(date, i))
}

/** Merge existing day rows into a new inclusive date range; re-orders by calendar order */
export function mergeDaysForRange(
  prevDays: DayEntry[],
  newStart: string,
  newEnd: string,
): { days: DayEntry[]; removedWithContent: DayEntry[] } {
  const dateList = datesInRangeInclusive(newStart, newEnd)
  const newSet = new Set(dateList)
  const byDate = new Map(prevDays.map((d) => [d.date, d]))
  const removed: DayEntry[] = []
  for (const d of prevDays) {
    if (!newSet.has(d.date) && dayHasContent(d)) removed.push(d)
  }
  const days: DayEntry[] = dateList.map((date, idx) => {
    const existing = byDate.get(date)
    if (existing) return { ...existing, order: idx }
    return newDayEntry(date, idx)
  })
  return { days, removedWithContent: removed }
}

export function sortTripsChronologically<T extends { startDate: string; endDate: string; id: string }>(
  trips: T[],
): T[] {
  return [...trips].sort((a, b) => {
    if (a.startDate !== b.startDate) return a.startDate < b.startDate ? -1 : 1
    if (a.endDate !== b.endDate) return a.endDate < b.endDate ? -1 : 1
    return a.id.localeCompare(b.id)
  })
}

export function daysDisplayOrder(days: DayEntry[]): DayEntry[] {
  return [...days].sort((a, b) => a.order - b.order)
}

export function weekBoundsMondayFirst(minDate: string, maxDate: string): { gridStart: Date; gridEnd: Date } {
  const min = parseDateOnly(minDate)
  const max = parseDateOnly(maxDate)
  return {
    gridStart: startOfWeek(min, { weekStartsOn: 1 }),
    gridEnd: endOfWeek(max, { weekStartsOn: 1 }),
  }
}

export function eachWeekRowStarts(gridStart: Date, gridEnd: Date): Date[] {
  const rows: Date[] = []
  let cur = gridStart
  while (cur <= gridEnd) {
    rows.push(cur)
    cur = addDays(cur, 7)
  }
  return rows
}

export function dateInWeek(weekStart: Date, isoDate: string): boolean {
  const d = parseDateOnly(isoDate)
  const end = new Date(weekStart)
  end.setDate(end.getDate() + 6)
  end.setHours(23, 59, 59, 999)
  return d >= weekStart && d <= end
}
