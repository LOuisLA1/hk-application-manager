import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: './', // 适配 GitHub Pages / Vercel / 本地静态分发
  server: {
    port: 3000,
    open: false,
  }
});
