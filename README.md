# La Forensica

A **zero-server** interactive bookshelf catalog built mostly with **React + TypeScript** and a companion **Rust → WebAssembly (`rust-search/`)** search engine. Every volume keeps its **exact original title** from Google Drive and links straight out to Google Drive — no backend server, no database, and no hosting bill.

## Architecture

- **`src/` (React 19 + TypeScript + Vite):** Warm archival bookshelf grid, catalog index table, expandable Drive collection/subfolder shelves, reading list bookmarks, local-only personal reading notes, opt-in Drive preview drawer, light/dark Reading Room theme, and JSON export.
- **`src/data/driveCatalog.json`:** Static metadata catalog (264 files across 18 folders — names, folder paths, MIME types, sizes, modified dates, and Drive links only). **No file contents were read or copied.**
- **`rust-search/` (Rust + `wasm-bindgen` + `serde`):** Client-side WebAssembly search, bounded Levenshtein fuzzy matching (typo tolerance), multi-facet filtering, format counting, and sorting — complete with unit tests (`cargo test`).
- **`src/lib/searchEngine.ts`:** Dynamically loads the compiled Rust/WASM module when available over HTTP/HTTPS, and seamlessly falls back to an exact-parity TypeScript engine (also used automatically when opened directly from disk over `file://`).

## Quick Start

```bash
npm install
npm run dev
```

## Build (Offline Single File or GitHub Pages)

```bash
npm run build
```

- **Without compiled `.wasm`:** Vite bundles everything into a single self-contained `dist/index.html` using `vite-plugin-singlefile`, so it works both on **GitHub Pages** and when opened directly from disk (`file://`).
- **With compiled `.wasm`:** Running `npm run build:wasm` first creates `src/wasm/`, and `vite.config.ts` automatically switches to relative static assets (`base: './'`) so the browser can stream-compile the Rust WebAssembly binary.

## Compiling the Rust/WASM Engine (Optional)

If Rust is not yet installed on your machine:

```bash
# 1. Install Rust from https://rustup.rs
# 2. Add the WebAssembly target & wasm-pack
rustup target add wasm32-unknown-unknown
cargo install wasm-pack

# 3. Run unit tests (optional)
cd rust-search && cargo test && cd ..

# 4. Build WASM + static site
npm run build:wasm
npm run build
```

## Free Deployment via GitHub Pages

1. Push this project to a GitHub repository (branch `main`).
2. In GitHub → **Settings → Pages → Build and deployment**, set Source to **GitHub Actions**.
3. The included workflow `.github/workflows/deploy.yml` automatically installs Rust + `wasm-pack`, compiles `rust-search/`, builds the React app, and publishes `dist/` to GitHub Pages at \$0 cost.

## Privacy Notice

- **Zero server / zero analytics:** Bookmarks, reading notes, theme preference, and custom entries stay inside your browser's `localStorage`.
- **Google Drive controls access:** Keep your Drive sharing set to **Restricted** so private documents stay readable only to authorized accounts.
- **Public GitHub note:** If your repository is public, the filenames and Drive URLs in `src/data/driveCatalog.json` will be visible even though the files themselves stay protected by Drive permissions.
