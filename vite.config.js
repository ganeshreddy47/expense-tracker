import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Relative asset paths also work when the built site is opened from dist
  // with VS Code Live Server and when deployed to GitHub Pages.
  base: './',
})
