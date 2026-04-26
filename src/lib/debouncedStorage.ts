const DEBOUNCE_MS = 350
let timer: ReturnType<typeof setTimeout> | null = null
let pending: { key: string; value: string } | null = null

export function flushPendingStorage(): void {
  if (timer) {
    clearTimeout(timer)
    timer = null
  }
  if (pending) {
    try {
      localStorage.setItem(pending.key, pending.value)
    } catch {
      /* quota / private mode */
    }
    pending = null
  }
}

function scheduleSet(key: string, value: string): void {
  pending = { key, value }
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => flushPendingStorage(), DEBOUNCE_MS)
}

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', flushPendingStorage)
  window.addEventListener('beforeunload', flushPendingStorage)
}

export const debouncedLocalStorage = {
  get length() {
    flushPendingStorage()
    return localStorage.length
  },
  clear() {
    flushPendingStorage()
    localStorage.clear()
  },
  getItem(key: string) {
    flushPendingStorage()
    return localStorage.getItem(key)
  },
  key(index: number) {
    flushPendingStorage()
    return localStorage.key(index)
  },
  removeItem(key: string) {
    flushPendingStorage()
    localStorage.removeItem(key)
  },
  setItem(key: string, value: string) {
    scheduleSet(key, value)
  },
} as Storage
