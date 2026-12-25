import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Зібраний інтерфейс кладемо в renderer/ - саме звідти його роздає
// локальний сервер усередині Electron (server/index.js).
export default defineConfig({
  plugins: [react()],
  base: '/',
  build: { outDir: 'renderer', emptyOutDir: true },
  server: { port: 5173, proxy: { '/api': 'http://127.0.0.1:47533' } },
});
