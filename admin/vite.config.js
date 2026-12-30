import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Admin panel port 5174 par chalega (backend CORS/CSRF allowedOrigins se match karta hai)
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5174,
  },
});
