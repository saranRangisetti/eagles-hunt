import path from 'node:path';
import { crx } from '@crxjs/vite-plugin';
import tailwind from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { manifest } from './manifest.config';

export default defineConfig({
  plugins: [react(), tailwind(), crx({ manifest })],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
  build: {
    rollupOptions: {
      input: { popup: 'src/popup/index.html' },
    },
  },
});
