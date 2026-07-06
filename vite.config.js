import { defineConfig } from 'vite';
import { resolve } from 'node:path';

// ESM only here — the UMD/browser-global build (core + jQuery bridge bundled
// together) comes from a separate entry (src/browser.js) built in
// scripts/build-extra.mjs, matching the glide-dropdown project's split.
export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.js'),
      name: 'CuiSlider',
      fileName: () => 'cui-slider.js',
      formats: ['es'],
    },
    rollupOptions: {
      output: {
        exports: 'named',
      },
    },
    sourcemap: true,
    minify: 'esbuild',
  },
});
