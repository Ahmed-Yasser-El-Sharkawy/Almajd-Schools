import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

// https://vitejs.dev/config/
// Two pages: the public site (index.html) and the password-protected
// secondary-school exams (secondary/index.html → /Almajd-Schools/secondary/).
export default defineConfig({
  plugins: [react()],
  base: '/Almajd-Schools/',
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        secondary: fileURLToPath(new URL('./secondary/index.html', import.meta.url)),
      },
    },
  },
})
