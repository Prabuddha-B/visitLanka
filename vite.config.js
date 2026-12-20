import { defineConfig } from 'vite'
import catalogue from './public/data/travel_recommendation_api.json' with { type: 'json' }
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // GitHub Pages serves the site under this path. Vite exposes it as import.meta.env.BASE_URL.
  base: '/visitLanka/',
  define: { __CATALOGUE__: JSON.stringify(catalogue) },
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      // Build each HTML page separately so direct links work on static hosting.
      input: ['index.html', 'about.html', 'contact.html', 'planner.html'],
    },
  },
})
