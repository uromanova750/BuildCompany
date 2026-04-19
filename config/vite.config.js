import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Локально: корінь `/`. Продакшн (GitHub Pages): підшлях репозиторію.
export default defineConfig(({ mode }) => ({
  base: mode === 'production' ? '/BuildCompany/' : '/',
  plugins: [react(), tailwindcss()],
}))
