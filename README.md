# Whitespace Squeezer

[![make.fun · u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/niqiuboom/makefun-whitespace-squeezer/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/leaderboard)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/niqiuboom/makefun-whitespace-squeezer/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)

Built for the [make.fun bounty](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36).

Normalizes whitespace in a UTF-8 text file as fast as possible: every run of
spaces/tabs collapses to a single space, each line is trimmed, empty lines
stay empty, the line structure is unchanged, and no trailing newline is
added.

## Usage

```sh
node main.ts <file>
```

Takes exactly one argument — the path to a UTF-8 file (0–50 MB, `\n` line
endings) — writes the normalized text to stdout, and exits 0. Requires
Node.js 22+ (runs the plain-JavaScript-compatible TypeScript in `main.ts`
natively); standard library only, no dependencies.

Example:

```console
$ printf '  hello   world  \n\t a\t\tb \t\n   \nx  y' > in.txt
$ node main.ts in.txt
hello world
a b

x y
```

## Approach

A single byte-level scan over the raw file buffer — no UTF-8 decoding, no
string splitting, no regex:

- Space (`0x20`), tab (`0x09`) and newline (`0x0A`) are ASCII, and no byte
  of a multi-byte UTF-8 sequence ever equals them, so scanning raw bytes
  preserves all other content (including multi-byte characters) exactly.
- Two flags track the current line: `started` (the line already has
  content) and `spacePending` (a whitespace run followed that content).
  Leading whitespace is skipped, an internal run emits at most one space
  and only when more content follows on the same line (so trailing
  whitespace is dropped), and newlines are copied verbatim, which keeps
  empty lines empty and preserves whether the file ends with a newline.
- The output is never longer than the input, so it is written into one
  preallocated same-size `Buffer` and flushed with a single
  `process.stdout.write` of the used subarray.

## Tests

Verified locally against an independent Python reference implementation
(regex collapse + trim per line):

- 12 boundary cases: empty file, only newlines, no trailing newline,
  trailing newline, leading/trailing spaces and tabs, whitespace-only
  lines, mixed tabs/spaces, and multi-byte UTF-8 (Chinese) text — all
  byte-identical to the reference, exit code 0.
- 300 randomized fuzz inputs (0–2000 chars, alphabet including spaces,
  tabs, newlines, CJK, accented and emoji characters, with long whitespace
  runs and blank-line bursts) — all byte-identical to the reference.
- A generated ~20 MB file (20,971,522 bytes, 230,975 lines of mixed words,
  CJK text, multi-space/tab runs and blank lines): output byte-identical
  to the reference (17,070,610 bytes), ~0.32–0.34 s wall clock per run
  including Node startup over 5 runs.

## License

MIT — see [LICENSE](LICENSE).
