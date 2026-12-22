/** Text preparation that needs no tokenizer, so a viewer can use it without loading the language engine. */

/** Splits text into lines, accepting LF, CRLF and CR (CODEV-A01-F04). */
export function splitLines(text: string): string[] {
  return text.split(/\r\n|\r|\n/);
}

/** Removes the common leading whitespace of all non-blank lines. */
export function dedent(text: string): string {
  const lines = text.split(/\r\n|\r|\n/);
  let min = Infinity;
  for (const l of lines) {
    if (!l.trim()) continue;
    const n = /^[ \t]*/.exec(l)![0].length;
    if (n < min) min = n;
  }
  if (!Number.isFinite(min) || min === 0) return text;
  return lines.map((l) => (l.trim() ? l.slice(min) : '')).join('\n');
}

/** Removes blank lines at the start and the end; inner blank lines stay. */
export function trimBlankLines(text: string): string {
  return text.replace(/^(?:[ \t]*\r?\n)+/, '').replace(/(?:\r?\n[ \t]*)+$/, '');
}

/** Wraps text in a Markdown fenced block whose fence is longer than any run of backticks inside (A15-F10). */
export function toMarkdownFence(text: string, language = ''): string {
  let longest = 2;
  for (const m of text.matchAll(/`+/g))
    longest = Math.max(longest, m[0].length);
  const fence = '`'.repeat(longest + 1);
  return `${fence}${language}\n${text.replace(/\n$/, '')}\n${fence}`;
}

/** Removes ANSI escape sequences, bidi controls and zero-width characters (CODEV-A12-F09, F10). */
export function stripInvisible(text: string, keepAnsi = false): string {
  let t = text;
  if (!keepAnsi)
    t = t
      .replace(/\u001b\[[0-9;?]*[ -\/]*[@-~]/g, '')
      .replace(/\u001b\][^\u0007\u001b]*(?:\u0007|\u001b\\)/g, '');
  return t.replace(
    /[‪-‮⁦-⁩​-‏⁠؜﻿\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g,
    '',
  );
}

/** Removes REPL prompts and output, keeping only the typed code (CODEV-A08-F12). */
export function stripReplPrompts(text: string): string {
  const lines = text.split(/\r\n|\r|\n/);
  if (!lines.some((l) => /^>>>(?: |$)/.test(l))) return text;
  const out: string[] = [];
  for (const l of lines) {
    const m = /^(?:>>>|\.\.\.)(?: (.*)|$)/.exec(l);
    if (m) out.push(m[1] ?? '');
  }
  return out.join('\n');
}
