import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // Relative asset paths, so the build also works under /crazy-button/ on GitHub Pages.
  base: './',
  plugins: [react(), tailwindcss()],
})
