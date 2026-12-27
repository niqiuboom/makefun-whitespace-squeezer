'use strict';
const fs = require('fs');

if (process.argv.length !== 3) {
  process.stderr.write('usage: node main.js <file>\n');
  process.exit(1);
}

// Byte-level scan: only 0x20 (space) and 0x09 (tab) are whitespace.
// Every other byte (including all UTF-8 multibyte sequences and \r)
// is copied through exactly, so the output is byte-exact for any
// UTF-8 input and the line structure is never changed.
// Output can never be longer than the input, so one preallocated
// buffer of input size is enough; no string decode, split, or regex.
const buf = fs.readFileSync(process.argv[2]);
const out = Buffer.allocUnsafe(buf.length);
let o = 0;
let pendingSpace = false; // a space/tab run seen after content on this line
let hasContent = false; // current line already has a non-whitespace byte
for (let i = 0; i < buf.length; i++) {
  const b = buf[i];
  if (b === 10) { // '\n': drop any pending (trailing) run, keep the newline
    pendingSpace = false;
    hasContent = false;
    out[o++] = 10;
  } else if (b === 32 || b === 9) { // space / tab
    if (hasContent) pendingSpace = true; // leading runs are dropped (trim)
  } else {
    if (pendingSpace) {
      out[o++] = 32; // collapse the whole run to a single space
      pendingSpace = false;
    }
    out[o++] = b;
    hasContent = true;
  }
}
// A pending run at EOF is trailing whitespace on the last line: dropped.
// No trailing newline is added when the input lacks one.
fs.writeSync(1, out.subarray(0, o));
