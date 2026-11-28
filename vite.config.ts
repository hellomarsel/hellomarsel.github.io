import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss(), {
    name: 'hero-background-preview',
    apply: 'serve',
    configureServer(server) {
      // Some editors replace images by renaming a new file instead of changing the existing one.
      // Listen for both cases, and wait briefly for the export/copy to finish.
      const pending = new Map<string, ReturnType<typeof setTimeout>>();
      const refresh = (file: string) => {
        const heroFile = path.relative(path.resolve(__dirname, 'public/assets/hero'), file);
        if (!['background-desktop.png', 'background-mobile.png'].includes(heroFile)) return;
        clearTimeout(pending.get(heroFile));
        pending.set(heroFile, setTimeout(() => {
          pending.delete(heroFile);
          server.ws.send({type: 'custom', event: 'hero-background:update', data: {path: '/assets/hero/' + heroFile, version: Date.now()}});
        }, 180));
      };
      server.watcher.on('add', refresh).on('change', refresh);
      server.httpServer?.once('close', () => {
        server.watcher.off('add', refresh).off('change', refresh);
        pending.forEach(timer => clearTimeout(timer));
      });
    },
  }],
  base: '/',
  resolve: {
    dedupe: ['react', 'react-dom'],
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
  server: {
    port: 3000,
    host: 'localhost',
    hmr: process.env.DISABLE_HMR !== 'true',
  },
});
