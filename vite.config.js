import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: '/visitLanka/',
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      input: ['index.html', 'about.html', 'contact.html'],
    },
  },
})
