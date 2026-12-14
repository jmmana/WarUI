import { mdEscape } from './md-sanitize.js';

const span = (cls: string, text: string): string =>
  `<span class="${cls}">${mdEscape(text)}</span>`;

const INLINE =
  /(`[^`\n]+`)|(\*\*[^*\n]+\*\*|__[^_\n]+__)|(\*[^*\n]+\*|_[^_\n]+_)|(~~[^~\n]+~~)|(!?\[[^\]\n]*\]\([^)\n]*\))|(<[^>\n]+>)/g;

function inline(text: string): string {
  let out = '';
  let last = 0;
  for (const m of text.matchAll(INLINE)) {
    out += mdEscape(text.slice(last, m.index));
    const cls = m[1]
      ? 't-code'
      : m[2]
        ? 't-strong'
        : m[3]
          ? 't-em'
          : m[4]
            ? 't-del'
            : m[5]
              ? 't-link'
              : 't-html';
    out += span(cls, m[0]);
    last = m.index + m[0].length;
  }
  return out + mdEscape(text.slice(last));
}

/** Highlights markdown source. The text content of the result equals the input exactly. */
export function mdHighlight(source: string): string {
  let fence = '';
  return source
    .split('\n')
    .map((line) => {
      const f = /^( {0,3})(`{3,}|~{3,})(.*)$/.exec(line);
      if (fence) {
        if (
          f &&
          f[2]![0] === fence[0] &&
          f[2]!.length >= fence.length &&
          !f[3]!.trim()
        ) {
          fence = '';
          return span('t-fence', line);
        }
        return span('t-codeblock', line);
      }
      if (f) {
        fence = f[2]!;
        return span('t-fence', line);
      }
      const h = /^( {0,3}#{1,6})(\s.*|)$/.exec(line);
      if (h) return span('t-heading', h[1]!) + span('t-heading-text', h[2]!);
      if (/^ {0,3}([-*_])(\s*\1){2,}\s*$/.test(line)) return span('t-hr', line);
      const q = /^( {0,3}>+\s?)(.*)$/.exec(line);
      if (q) return span('t-quote', q[1]!) + inline(q[2]!);
      const l = /^(\s*(?:[-*+]|\d{1,9}[.)])\s+(?:\[[ xX]\]\s+)?)(.*)$/.exec(
        line,
      );
      if (l) return span('t-list', l[1]!) + inline(l[2]!);
      return inline(line);
    })
    .join('\n');
}
