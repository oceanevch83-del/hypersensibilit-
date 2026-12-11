import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// `base` relatif : le site fonctionne aussi bien sur GitHub Pages
// (https://<compte>.github.io/<repo>/) que sur Vercel / Netlify ou en local.
export default defineConfig({
  plugins: [react()],
  base: './',
  build: { target: 'es2020', sourcemap: false },
});
