import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { localCmsPlugin } from './vite-cms-plugin';

export default defineConfig({
  plugins: [react(), localCmsPlugin()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
  },
});
