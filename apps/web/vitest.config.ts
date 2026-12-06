import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

process.env.VITEST_SKIP_INSTALL_CHECKS = '1';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    globals: true,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
