import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { markdown } from './plugins/markdown';

// base './' so the built site works from any sub-path (GitHub Pages, a folder on a server).
export default defineConfig({
  base: './',
  plugins: [markdown(), vue()],
  server: {
    port: 5173,
    // The gallery lets only bot-avatar.com read its packs; the home page uses this while developing.
    proxy: {
      '/gallery-dev': {
        target: 'https://gallery.bot-avatar.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/gallery-dev/, ''),
      },
    },
  },
  build: { chunkSizeWarningLimit: 2000 },
});
