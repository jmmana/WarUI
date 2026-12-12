export type RichTextFormat = 'html' | 'markdown';

const ALLOWED = new Set([
  'b',
  'strong',
  'i',
  'em',
  'u',
  'ul',
  'ol',
  'li',
  'a',
  'p',
  'br',
  'h1',
  'h2',
  'h3',
]);

/** Removes scripts, event handlers and unsafe link targets. Pure string work, no DOM. */
export function sanitizeRichText(html: string): string {
  const cleaned = html.replace(
    /<(script|style|iframe|object|embed)[\s\S]*?<\/\1\s*>/gi,
    '',
  );
  return cleaned.replace(
    /<\/?([a-zA-Z][a-zA-Z0-9]*)([^>]*)>/g,
    (tag, name: string, attrs: string) => {
      const lower = name.toLowerCase();
      if (!ALLOWED.has(lower)) return '';
      if (tag.startsWith('</')) return `</${lower}>`;
      if (lower === 'a') {
        const href = /href\s*=\s*("([^"]*)"|'([^']*)')/i.exec(attrs);
        const url = (href?.[2] ?? href?.[3] ?? '').trim();
        const safe = /^(https?:|mailto:|\/|#)/i.test(
          url.replace(/[\u0000- ]/g, ''),
        );
        return safe
          ? `<a href="${url.replace(/"/g, '&quot;')}" rel="noopener noreferrer">`
          : '<a>';
      }
      return `<${lower}>`;
    },
  );
}

export function htmlToMarkdown(html: string): string {
  return sanitizeRichText(html)
    .replace(
      /<h([1-3])>([\s\S]*?)<\/h\1>/g,
      (_m, n: string, t: string) => `${'#'.repeat(Number(n))} ${t}\n\n`,
    )
    .replace(/<(b|strong)>([\s\S]*?)<\/\1>/g, '**$2**')
    .replace(/<(i|em)>([\s\S]*?)<\/\1>/g, '*$2*')
    .replace(/<a href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g, '[$2]($1)')
    .replace(/<li>([\s\S]*?)<\/li>/g, '- $1\n')
    .replace(/<br\s*\/?>/g, '\n')
    .replace(/<\/p>/g, '\n\n')
    .replace(/<[^>]+>/g, '')
    .trim();
}

export function markdownToHtml(md: string): string {
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const inline = (s: string) =>
    esc(s)
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
  return sanitizeRichText(
    md
      .split(/\n{2,}/)
      .map((block) => {
        const h = /^(#{1,3}) (.*)$/.exec(block);
        if (h) return `<h${h[1]!.length}>${inline(h[2]!)}</h${h[1]!.length}>`;
        if (/^- /.test(block))
          return `<ul>${block
            .split('\n')
            .map((l) => `<li>${inline(l.replace(/^- /, ''))}</li>`)
            .join('')}</ul>`;
        return `<p>${inline(block)}</p>`;
      })
      .join(''),
  );
}

export interface RichTextCell {
  /** What the grid stores after save, in the configured format. */
  save(editorHtml: string): string;
  /** Escape leaves the original content untouched. */
  cancel(): string;
  /** Plain text for CSV export. */
  plain(): string;
  readonly value: () => string;
}

export function createRichTextCell(
  original: string,
  richTextFormat: RichTextFormat = 'html',
): RichTextCell {
  let value = original;
  return {
    value: () => value,
    save(editorHtml) {
      value =
        richTextFormat === 'html'
          ? sanitizeRichText(editorHtml)
          : htmlToMarkdown(editorHtml);
      return value;
    },
    cancel: () => value,
    plain: () =>
      (richTextFormat === 'html' ? value : markdownToHtml(value))
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim(),
  };
}
