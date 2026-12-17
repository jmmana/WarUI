import type { CodeViewHost } from './code-view-host.js';

/**
 * Markup for the clipboard: every text is escaped and the colours are read from the rendered
 * tokens, so the theme in use is what gets pasted. The markup is a string for the clipboard and is
 * never parsed into the page (CODEV-A15-F11).
 */
export function getHighlightedHtml(host: CodeViewHost): string {
  const esc = (t: string): string =>
    t
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  const win = host.ownerDocument.defaultView;
  const colors = new Map<string, string>();
  for (const el of host.renderRoot.querySelectorAll<HTMLElement>(
    '[class^="t-"]',
  )) {
    const cat = [...el.classList].find((c) => c.startsWith('t-'))?.slice(2);
    const color = win?.getComputedStyle(el).color;
    if (cat && color && !colors.has(cat)) colors.set(cat, color);
  }
  const body = host.rawLines
    .map((line, i) => {
      let at = 0;
      let out = '';
      for (const t of host.tokenCache.lines[i] ?? []) {
        if (t.start > at) out += esc(line.slice(at, t.start));
        const color = colors.get(t.category);
        const text = esc(line.slice(t.start, t.end));
        out += color ? `<font color="${esc(color)}">${text}</font>` : text;
        at = t.end;
      }
      return out + esc(line.slice(at));
    })
    .join('\n');
  return `<pre><code>${body}</code></pre>`;
}

/** Replaces the text. */
export function setCode(host: CodeViewHost, text: string): void {
  host.code = text;
}

/** Empties the viewer. */
export function applyEmptyCode(host: CodeViewHost): void {
  host.code = '';
  host._child = '';
}

/** The text that is shown (after dedent, formatting and truncation). */
export function getText(host: CodeViewHost): string {
  return host.visible;
}

/** Get lines for the code view. */
export function getLines(host: CodeViewHost): readonly string[] {
  return host.rawLines;
}

/** A shown line (1-based) or `undefined`. */
export function getLine(host: CodeViewHost, n: number): string | undefined {
  return host.rawLines[Math.floor(n) - 1];
}
