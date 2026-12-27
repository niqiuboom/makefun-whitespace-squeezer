# Whitespace Squeezer

[![make.fun · u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)
[![make.fun rank](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/niqiuboom/makefun-whitespace-squeezer/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)
[![make.fun reward](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/niqiuboom/makefun-whitespace-squeezer/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)

Built for the [make.fun bounty](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36).

Normalizes whitespace in a UTF-8 text file: every run of spaces/tabs
collapses to a single space, each line is trimmed, empty lines stay
empty, and the line structure is unchanged (no newlines added or
removed, no trailing newline added when the input lacks one).

## Approach

Single-pass byte-level scan over the raw file buffer — no string
decoding, splitting, or regex. Only `0x20` (space) and `0x09` (tab)
count as whitespace; every other byte, including all UTF-8 multibyte
sequences, is copied through exactly, so output bytes are exact for
any UTF-8 input. A pending-space flag collapses interior runs to one
space and drops leading/trailing runs per line. The output is written
into one preallocated buffer of input size (output can never be
longer than input) and flushed with a single `writeSync` to stdout.
Node standard library only, no network, deterministic.

## Usage

```sh
node main.js <file>
```

Takes exactly one argument, the path to a UTF-8 text file (0–50 MB,
`\n` line endings), and writes the normalized text to stdout.

## Tests

Verified locally against a reference implementation:

- Empty file, single space, only-newlines input
- No trailing newline (none added) and trailing newline (kept)
- All-space / all-tab lines become empty lines
- Tabs and long space/tab runs collapse to one space
- UTF-8 multibyte text (Chinese, accented Latin, non-breaking space)
  preserved byte-exactly; `\r` bytes preserved as ordinary content
- 200 randomized fuzz cases compared byte-for-byte with the reference
- ~20 MB generated file (20,971,531 bytes in, 14,550,430 bytes out):
  ~0.37 s best of 5 runs including process start and stdout capture,
  vs ~1.39 s for a regex-based version on the same input
