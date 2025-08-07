import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import basicSsl from '@vitejs/plugin-basic-ssl'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), basicSsl()],
  server: {
    port: 5173,
    host: true, // Permitir acceso desde cualquier IP (true es más compatible)
    strictPort: false, // Permite cambiar puerto si está ocupado
    https: true, // Simplificar configuración HTTPS
    cors: true, // Habilitar CORS
    // Configuración más permisiva para móviles
    fs: {
      strict: false
    }
  }
})
