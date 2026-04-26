// Vitest global setup file.
// Purpose: Prime vite's module runner with a pure-ESM module BEFORE any test
// imports pdf-parse (via extract.ts). This is needed because vite patches
// Node's Module._load, and the patched version only handles pdf.js's webpack
// bootstrap correctly after at least one pure-ESM module has been processed
// through vite's module runner.
//
// nanoid is the pure-ESM module we use (it's already a project dependency
// used by entries.ts and simple.ts). We import it here for its side-effect
// of initializing vite's ESM module runner state.
import 'nanoid';
