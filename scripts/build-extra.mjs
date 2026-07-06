import { build } from 'vite';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createContext, runInContext } from 'node:vm';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const root = resolve(__dirname, '..');

// jQuery bridge ships as its own ESM module so core-only consumers don't pay
// for it (`import '@cliqthemes/cliq-slider-control/jquery'`).
await build({
  root,
  configFile: false,
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    lib: {
      entry: resolve(root, 'src/jquery/index.js'),
      formats: ['es'],
      fileName: () => 'cui-slider-jquery.js',
    },
    minify: 'esbuild',
    sourcemap: true,
  },
});

// UMD/browser-global build: core + jQuery bridge bundled together, so a
// plain <script> tag gets `window.CuiSlider` as the constructor directly,
// with the jQuery plugin auto-registering if jQuery is already on the page.
await build({
  root,
  configFile: false,
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    lib: {
      entry: resolve(root, 'src/browser.js'),
      name: 'CuiSlider',
      formats: ['umd'],
      fileName: () => 'cui-slider.umd.cjs',
    },
    rollupOptions: {
      output: {
        exports: 'default',
      },
    },
    minify: 'esbuild',
    sourcemap: true,
  },
});

// Sanity-check the UMD output the way a plain <script> tag would load it.
{
  const code = readFileSync(resolve(root, 'dist/cui-slider.umd.cjs'), 'utf8');
  const sandbox = {};
  sandbox.globalThis = sandbox;
  sandbox.self = sandbox;
  createContext(sandbox);
  runInContext(code, sandbox);
  if (typeof sandbox.CuiSlider !== 'function') {
    throw new Error('dist/cui-slider.umd.cjs sanity check failed: window.CuiSlider must be the constructor.');
  }
}

// Single combined stylesheet: base structural styles + light/dark themes.
await build({
  root,
  configFile: false,
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    rollupOptions: {
      input: resolve(root, 'src/styles/index.css'),
      output: {
        assetFileNames: 'cui-slider.css',
      },
    },
  },
});
