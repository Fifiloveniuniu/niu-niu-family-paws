import { defineConfig } from 'vite';
import businessCardPlugin from './scripts/business-card-vite.mjs';
export default defineConfig(({ mode }) => ({
  plugins: [businessCardPlugin()],
  server: {
    host: mode === 'test' ? '127.0.0.1' : 'localhost',
    proxy: { '/api': mode === 'test' ? 'http://127.0.0.1:8081' : 'http://127.0.0.1:8080' },
  },
}));
