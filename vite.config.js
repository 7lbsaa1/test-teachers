import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base: './'  (كانت '/') — مسارات نسبية تشتغل على GitHub Pages تحت /7lbsaateachers/
// وعلى Vercel على الجذر، فالملفات مش هتدي 404 في الحالتين.
export default defineConfig({
  plugins: [react()],
  base: './',
})
