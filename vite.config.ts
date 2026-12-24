import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), tailwindcss()],
  base: './',
  build: isSsrBuild ? { copyPublicDir: false } : { assetsInlineLimit: 0, modulePreload: false },
}))
