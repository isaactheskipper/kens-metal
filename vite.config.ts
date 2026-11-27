import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/kens-metal/',
  build: {
    target: 'es2020',
    cssCodeSplit: false,
  },
})
