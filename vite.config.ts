import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Production: set to `/<repository-name>/` for GitHub Pages project sites.
// Development uses `/` so `npm run dev` works at the root URL.
export default defineConfig(({ mode }) => ({
  base: mode === 'production' ? '/itinerary-planner/' : '/',
  plugins: [react()],
}))
