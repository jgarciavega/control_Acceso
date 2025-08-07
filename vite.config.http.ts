import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Configuración HTTP ultra simple para móviles
export default defineConfig({
  plugins: [react()],
  server: {
    port: 8080,
    host: '0.0.0.0',
    strictPort: false,
    cors: {
      origin: "*",
      methods: ["GET", "POST", "PUT", "DELETE"],
      allowedHeaders: ["*"]
    },
    https: false,
    // Configuración de red más permisiva
    proxy: {}
  }
})
