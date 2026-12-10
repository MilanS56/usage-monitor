import { defineConfig } from 'vitest/config'; import react from '@vitejs/plugin-react';
export default defineConfig({
  plugins:[react()],
  root:'src/renderer',
  // Electron loads the production UI through file://, so asset URLs must be relative.
  base:'./',
  build:{outDir:'../../dist', emptyOutDir:true},
  test:{ environment:'node', include:['../tests/**/*.test.ts'] }
});
