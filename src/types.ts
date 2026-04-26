export type TravelMode = 'flight' | 'train' | 'car' | 'ferry' | 'other'

export type TravelBlock = {
  enabled: boolean
  mode?: TravelMode
  departureTime?: string
  arrivalTime?: string
  label?: string
}

export type DayEntry = {
  id: string
  date: string
  notes: string
  travel: TravelBlock
  order: number
}

export type Trip = {
  id: string
  name: string
  startDate: string
  endDate: string
  days: DayEntry[]
  layoutMode: 'horizontal' | 'calendar'
  createdAt: string
  updatedAt: string
}

export const APP_STATE_VERSION = 1

export type AppState = {
  version: number
  trips: Trip[]
  activeTripId: string | null
}
