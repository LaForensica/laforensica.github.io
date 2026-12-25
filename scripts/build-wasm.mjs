import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const crateDir = path.join(root, 'rust-search');
const outDir = path.join(root, 'src/wasm');

function hasCommand(cmd) {
  try {
    execFileSync(cmd, ['--version'], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

if (!hasCommand('wasm-pack')) {
  console.log('wasm-pack is not installed on this machine.');
  console.log('The React app will continue using the exact-parity TypeScript fallback engine.');
  console.log('To compile the Rust/WASM module locally:');
  console.log('  1. Install Rust via https://rustup.rs');
  console.log('  2. rustup target add wasm32-unknown-unknown');
  console.log('  3. cargo install wasm-pack');
  console.log('  4. npm run build:wasm');
  process.exit(0);
}

fs.mkdirSync(outDir, { recursive: true });
execFileSync(
  'wasm-pack',
  ['build', crateDir, '--target', 'web', '--out-dir', outDir, '--out-name', 'rust_search', '--release'],
  { stdio: 'inherit' }
);
console.log(`Compiled Rust/WASM search module into ${outDir}`);
