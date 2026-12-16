import { defineConfig } from 'vite';
import zaloMiniApp from 'zmp-vite-plugin';
import react from '@vitejs/plugin-react';

export default defineConfig({
  root: './src',
  base: '',
  plugins: [zaloMiniApp(), react()],
  build: {
    outDir: '../www',
    emptyOutDir: true,
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 1200,
  },
});
