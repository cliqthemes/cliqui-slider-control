import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cpSync, mkdirSync, readFileSync, writeFileSync, rmSync, existsSync } from 'node:fs';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const root = resolve(__dirname, '..');
const distDir = resolve(root, 'dist');
const demoDir = resolve(root, 'demo-dist');

if (!existsSync(distDir)) {
  throw new Error('dist/ not found — run `npm run build` before build-demo.mjs.');
}

rmSync(demoDir, { recursive: true, force: true });
mkdirSync(demoDir, { recursive: true });

// Ship the real built ESM output (+ jQuery bridge) — this is exactly what an
// npm consumer gets, so the hosted demo doubles as an integration check.
cpSync(resolve(distDir, 'cui-slider.js'), resolve(demoDir, 'cui-slider.js'));
cpSync(resolve(distDir, 'cui-slider.js.map'), resolve(demoDir, 'cui-slider.js.map'));
cpSync(resolve(distDir, 'cui-slider-jquery.js'), resolve(demoDir, 'cui-slider-jquery.js'));
cpSync(resolve(distDir, 'cui-slider-jquery.js.map'), resolve(demoDir, 'cui-slider-jquery.js.map'));
cpSync(resolve(distDir, 'cui-slider.css'), resolve(demoDir, 'cui-slider.css'));

// Rewrite the example page's dev-server-only `/src/...` imports to point at
// the copied dist files instead, so it works as static hosting with no
// bundler or server-side resolution.
let html = readFileSync(resolve(root, 'examples/index.html'), 'utf8');

html = html.replace('<link rel="stylesheet" href="/src/styles/index.css" />', '<link rel="stylesheet" href="./cui-slider.css" />');
html = html.replace("import { CuiSlider } from '/src/index.js';", "import { CuiSlider } from './cui-slider.js';");
html = html.replace("import { registerJQueryPlugin } from '/src/jquery/index.js';", "import { registerJQueryPlugin } from './cui-slider-jquery.js';");

if (html.includes('/src/')) {
  throw new Error('build-demo.mjs: examples/index.html still references /src/ after rewriting — update the replacement to match.');
}

writeFileSync(resolve(demoDir, 'index.html'), html);

console.log(`Demo written to ${demoDir}`);
