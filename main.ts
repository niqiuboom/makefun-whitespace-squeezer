import { readFileSync } from "node:fs";

// Byte-level scan: space (0x20), tab (0x09) and newline (0x0A) are ASCII,
// and no byte of a multi-byte UTF-8 sequence ever equals them, so scanning
// the raw buffer preserves all non-whitespace bytes exactly without paying
// for UTF-8 decoding or string allocation. Output is never longer than the
// input, so one same-size buffer is enough.
const buf = readFileSync(process.argv[2]);
const out = Buffer.allocUnsafe(buf.length);
let o = 0;
let started = false; // current line already has content
let spacePending = false; // whitespace run seen after content on this line

for (let i = 0; i < buf.length; i++) {
  const b = buf[i];
  if (b !== 32 && b !== 9) {
    if (b === 10) {
      out[o++] = 10;
      started = false;
      spacePending = false;
    } else {
      if (spacePending) {
        out[o++] = 32;
        spacePending = false;
      }
      out[o++] = b;
      started = true;
    }
  } else if (started) {
    // Collapse the whole run into at most one space, emitted only if more
    // content follows on this line (so trailing whitespace is dropped).
    spacePending = true;
  }
}

process.stdout.write(out.subarray(0, o));
