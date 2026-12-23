import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Relative base so the built files work from a domain root or any sub-path.
export default defineConfig({
  base: './',
  plugins: [react()],
})
