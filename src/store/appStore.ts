import { arrayMove } from '@dnd-kit/sortable'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import {
  buildDaysForRange,
  daysDisplayOrder,
  mergeDaysForRange,
  sortTripsChronologically,
} from '../lib/dates'
import { debouncedLocalStorage, flushPendingStorage } from '../lib/debouncedStorage'
import type { DayEntry, TravelBlock, Trip } from '../types'
import { APP_STATE_VERSION } from '../types'

function nowIso(): string {
  return new Date().toISOString()
}

function fixActiveTripId(trips: Trip[], activeTripId: string | null): string | null {
  if (trips.length === 0) return null
  if (activeTripId && trips.some((t) => t.id === activeTripId)) return activeTripId
  const sorted = sortTripsChronologically(trips)
  return sorted[0]?.id ?? null
}

type AppStore = {
  version: number
  trips: Trip[]
  activeTripId: string | null

  setActiveTripId: (id: string | null) => void
  createTrip: (name: string, startDate: string, endDate: string) => void
  updateTripName: (tripId: string, name: string) => void
  /** Applies new range; caller must confirm if previewRangeLoss returns non-empty */
  applyTripDateRange: (tripId: string, startDate: string, endDate: string) => void
  previewRangeLoss: (tripId: string, startDate: string, endDate: string) => DayEntry[]
  updateDay: (tripId: string, dayId: string, patch: Partial<Pick<DayEntry, 'notes'>> & { travel?: Partial<TravelBlock> }) => void
  reorderDays: (tripId: string, oldIndex: number, newIndex: number) => void
  setLayoutMode: (tripId: string, layout: Trip['layoutMode']) => void
  deleteTrip: (tripId: string) => void
}

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      version: APP_STATE_VERSION,
      trips: [],
      activeTripId: null,

      setActiveTripId: (id) => set({ activeTripId: id }),

      createTrip: (name, startDate, endDate) => {
        const t = nowIso()
        const trip: Trip = {
          id: crypto.randomUUID(),
          name: name.trim() || 'Untitled trip',
          startDate,
          endDate,
          days: buildDaysForRange(startDate, endDate),
          layoutMode: 'horizontal',
          createdAt: t,
          updatedAt: t,
        }
        set((s) => ({
          trips: [...s.trips, trip],
          activeTripId: trip.id,
        }))
        flushPendingStorage()
      },

      updateTripName: (tripId, name) =>
        set((s) => ({
          trips: s.trips.map((tr) =>
            tr.id === tripId ? { ...tr, name: name.trim() || tr.name, updatedAt: nowIso() } : tr,
          ),
        })),

      previewRangeLoss: (tripId, startDate, endDate) => {
        const tr = get().trips.find((t) => t.id === tripId)
        if (!tr) return []
        return mergeDaysForRange(tr.days, startDate, endDate).removedWithContent
      },

      applyTripDateRange: (tripId, startDate, endDate) => {
        set((s) => {
          const tr = s.trips.find((t) => t.id === tripId)
          if (!tr) return s
          const { days } = mergeDaysForRange(tr.days, startDate, endDate)
          return {
            trips: s.trips.map((t) =>
              t.id === tripId
                ? {
                    ...t,
                    startDate,
                    endDate,
                    days,
                    updatedAt: nowIso(),
                  }
                : t,
            ),
          }
        })
      },

      updateDay: (tripId, dayId, patch) =>
        set((s) => ({
          trips: s.trips.map((tr) => {
            if (tr.id !== tripId) return tr
            return {
              ...tr,
              updatedAt: nowIso(),
              days: tr.days.map((d) => {
                if (d.id !== dayId) return d
                const travel =
                  patch.travel !== undefined ? { ...d.travel, ...patch.travel } : d.travel
                return {
                  ...d,
                  notes: patch.notes !== undefined ? patch.notes : d.notes,
                  travel,
                }
              }),
            }
          }),
        })),

      reorderDays: (tripId, oldIndex, newIndex) => {
        if (oldIndex === newIndex) return
        set((s) => {
          const tr = s.trips.find((t) => t.id === tripId)
          if (!tr) return s
          const ordered = daysDisplayOrder(tr.days)
          const moved = arrayMove(ordered, oldIndex, newIndex)
          const days = moved.map((d, i) => ({ ...d, order: i }))
          return {
            trips: s.trips.map((t) =>
              t.id === tripId ? { ...t, days, updatedAt: nowIso() } : t,
            ),
          }
        })
      },

      setLayoutMode: (tripId, layout) =>
        set((s) => ({
          trips: s.trips.map((t) =>
            t.id === tripId ? { ...t, layoutMode: layout, updatedAt: nowIso() } : t,
          ),
        })),

      deleteTrip: (tripId) => {
        set((s) => {
          const trips = s.trips.filter((t) => t.id !== tripId)
          const activeTripId = fixActiveTripId(trips, s.activeTripId === tripId ? null : s.activeTripId)
          return { trips, activeTripId }
        })
        flushPendingStorage()
      },
    }),
    {
      name: 'itinerary_planner_app_v1',
      storage: createJSONStorage(() => debouncedLocalStorage),
      version: APP_STATE_VERSION,
      partialize: (s) => ({
        version: s.version,
        trips: s.trips,
        activeTripId: s.activeTripId,
      }),
    },
  ),
)

useAppStore.persist.onFinishHydration(() => {
  const { trips, activeTripId } = useAppStore.getState()
  const next = fixActiveTripId(trips, activeTripId)
  if (next !== activeTripId) useAppStore.setState({ activeTripId: next })
})

export function getActiveTrip(trips: Trip[], activeTripId: string | null): Trip | undefined {
  if (!activeTripId) return undefined
  return trips.find((t) => t.id === activeTripId)
}
