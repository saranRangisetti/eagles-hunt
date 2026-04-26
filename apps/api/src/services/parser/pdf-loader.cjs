'use strict';
// This file is intentionally .cjs so that Node.js/vite loads it as native
// CommonJS, bypassing vite's ESM SSR module transform. This ensures pdf-parse
// and its bundled pdf.js are initialized in a stable CJS context regardless
// of what pure-ESM packages (like nanoid) have been loaded previously.
//
// We use createRequire(__filename) to create a require that is bound to THIS
// file's directory and uses Node's native module loader (bypassing any vite
// require interception that may be active in the parent context).
const { createRequire } = require('node:module');
const _require = createRequire(__filename);

/**
 * @param {Buffer} buf
 * @returns {Promise<{text: string}>}
 */
function parsePdf(buf) {
  const pdfParse = _require('pdf-parse/lib/pdf-parse.js');
  return pdfParse(buf);
}

/**
 * @param {{buffer: Buffer}} opts
 * @returns {Promise<{value: string}>}
 */
function extractDocx(opts) {
  const mammoth = _require('mammoth');
  return mammoth.extractRawText(opts);
}

module.exports = { parsePdf, extractDocx };
