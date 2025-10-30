import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    // === NEW ADDITION: Force Host Binding ===
    host: true, 
    // =======================================
    proxy: {
      '/api': {
        // We will target a simple HTTP localhost URL, even though it forwards to HTTPS
        target: 'http://localhost:5001', 
        changeOrigin: true,      
        secure: false,          
      },
    },
  },
});