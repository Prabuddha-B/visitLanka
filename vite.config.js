import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // GitHub Pages serves the site under this path. Vite exposes it as import.meta.env.BASE_URL.
  base: '/visitLanka/',
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      // Build each HTML page separately so direct links work on static hosting.
      input: ['index.html', 'about.html', 'contact.html'],
    },
  },
})
