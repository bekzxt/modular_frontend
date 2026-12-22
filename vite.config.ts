import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import { visualizer } from 'rollup-plugin-visualizer';
import { defineConfig } from 'vitest/config';

// Extra build modes:
//   --mode profile  production build that React DevTools Profiler can record
//   --mode analyze  writes the bundle treemap to dist/bundle.html
export default defineConfig(({ mode }) => ({
  plugins: [react(), mode === 'analyze' && visualizer({ filename: 'dist/bundle.html', gzipSize: true })],
  // readable component names in the profiler
  esbuild: { keepNames: mode === 'profile' },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      ...(mode === 'profile' && { 'react-dom/client': 'react-dom/profiling' }),
    },
  },
  test: {
    environment: 'node',
  },
}));
