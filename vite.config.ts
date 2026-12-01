import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export default defineConfig(({ mode }) => {
  const remoteAssets = mode === 'evomeme';
  return {
    base: './',
    publicDir: !remoteAssets,
    define: {
      __EVOMEME_REMOTE_ASSETS__: JSON.stringify(remoteAssets),
    },
    plugins: [
      react(),
      ...(remoteAssets ? [{
        name: 'emit-runtime-config',
        generateBundle() {
          this.emitFile({
            type: 'asset',
            fileName: 'config.json',
            source: readFileSync(resolve('public/config.json'), 'utf8'),
          });
        },
      }] : []),
    ],
    build: { emptyOutDir: true },
  };
});
