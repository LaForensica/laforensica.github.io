import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

const wasmPkgPath = path.resolve(__dirname, 'src/wasm/rust_search.js');
const hasCompiledWasm = fs.existsSync(wasmPkgPath);

// When no compiled .wasm binary is present yet, bundle into a single self-contained
// dist/index.html so it can be opened directly from disk (file://) OR hosted on GitHub Pages.
// Once `npm run build:wasm` generates src/wasm/, switch to standard relative static assets
// so the browser can stream-compile the .wasm module on GitHub Pages or `vite preview`.
export default defineConfig({
  base: './',
  plugins: [react(), ...(!hasCompiledWasm ? [viteSingleFile()] : [])],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    target: 'es2022',
  },
});
