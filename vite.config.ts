/// <reference types="vitest/config" />
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages 用の base。リポジトリ名（/card-drill/）で配信する想定。
// VITE_BASE を渡せば上書き可（Vercel 等ルート配信なら VITE_BASE=/）。
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', 'VITE_');
  return {
    base: env.VITE_BASE ?? '/card-drill/',
    plugins: [react()],
    test: {
      environment: 'jsdom',
      globals: true,
      include: ['src/**/*.{test,spec}.{ts,tsx}'],
    },
  };
});
