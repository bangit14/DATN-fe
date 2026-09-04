import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      src: path.resolve(__dirname, './src'),
      components: path.resolve(__dirname, './src/components'),
      layouts: path.resolve(__dirname, './src/layouts'),
      views: path.resolve(__dirname, './src/views'),
      services: path.resolve(__dirname, './src/services'),
      context: path.resolve(__dirname, './src/context'),
      constants: path.resolve(__dirname, './src/constants'),
      assets: path.resolve(__dirname, './src/assets'),
      utils: path.resolve(__dirname, './src/utils'),
    },
  },
  define: {
    global: 'window',
  },
  server: {
    port: 5173,
  },
})
