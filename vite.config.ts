import { defineConfig } from 'vite';

export default defineConfig({
  root: 'world',
  publicDir: 'public',
  base: '/',
  build: {
    outDir: '../.build',
    emptyOutDir: true,
    target: 'es2020',
    assetsInlineLimit: 0,
    sourcemap: false,
  },
  server: { port: 5173, host: true },
  preview: { port: 4173 },
});
