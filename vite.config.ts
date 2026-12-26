import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages project sites are served under /<repo-name>/.
// Override at build time with VITE_BASE if the repository name changes.
export default defineConfig({
  base: process.env.VITE_BASE || '/bluetooth-protocol-visualizer/',
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
