import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {defineConfig} from 'vite';

// Builds into ../wordcraft, which the main site shows in its "Word Games" tab.
// Relative base, so it works under any GitHub Pages path.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: {outDir: '../wordcraft', emptyOutDir: true},
});
