import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const VIRTUAL_FRAMES_ID = 'virtual:ignitia-frames';
const RESOLVED_VIRTUAL_FRAMES_ID = '\0' + VIRTUAL_FRAMES_ID;

function ignitiaFramesPlugin(): Plugin {
  const framesDir = path.resolve(__dirname, 'public/animations/ignitia-awakening');
  const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });
  const validExt = /\.(jpe?g|png|webp|avif)$/i;

  const getFrameUrls = (): string[] => {
    if (!fs.existsSync(framesDir)) return [];
    return fs
      .readdirSync(framesDir)
      .filter((file: string) => validExt.test(file))
      .sort((a: string, b: string) => collator.compare(a, b))
      .map((file: string) => `/animations/ignitia-awakening/${file}`);
  };

  return {
    name: 'ignitia-frames-manifest',
    resolveId(id) {
      if (id === VIRTUAL_FRAMES_ID) return RESOLVED_VIRTUAL_FRAMES_ID;
      return null;
    },
    load(id) {
      if (id === RESOLVED_VIRTUAL_FRAMES_ID) {
        const urls = getFrameUrls();
        return `export default ${JSON.stringify(urls)};`;
      }
      return null;
    },
    configureServer(server) {
      server.watcher.add(framesDir);
      const reloadFrames = (filePath: string) => {
        if (filePath.startsWith(framesDir)) {
          const mod = server.moduleGraph.getModuleById(RESOLVED_VIRTUAL_FRAMES_ID);
          if (mod) {
            server.moduleGraph.invalidateModule(mod);
            server.ws.send({ type: 'full-reload' });
          }
        }
      };
      server.watcher.on('add', reloadFrames);
      server.watcher.on('unlink', reloadFrames);
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), ignitiaFramesPlugin()],
  server: {
    proxy: {
      '/api': {
        target:
          process.env.VITE_API_PROXY_TARGET ||
          'https://ignitia-2027-5tso.onrender.com',
        changeOrigin: true,
        secure: true,
        configure(proxy) {
          proxy.on('proxyRes', (proxyRes) => {
            const setCookie = proxyRes.headers['set-cookie'];
            if (Array.isArray(setCookie)) {
              proxyRes.headers['set-cookie'] = setCookie.map((cookie) =>
                cookie
                  .replace(/;\s*Secure/gi, '')
                  .replace(/;\s*SameSite=None/gi, '; SameSite=Lax')
              );
            }
          });
        },
      },
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          motion: ['framer-motion', 'gsap', 'lenis'],
        },
      },
    },
  },
});
