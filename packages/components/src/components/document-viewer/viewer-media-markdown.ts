import type { WarDocumentViewerMarkdownOptions } from './viewer-types.js';
import { SAFE_URL } from './viewer-media-svg.js';

const escapeHtml = (s: string): string =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/** A small, safe Markdown renderer: headings, lists, tables, code, emphasis, links and images. */
/** Renders inline Markdown formatting (code, images, links, emphasis, strikethrough). */
function renderMarkdownInline(raw: string, options: WarDocumentViewerMarkdownOptions, policy: string): string {
    let out = options.allowHtml ? raw : escapeHtml(raw);
    out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
    out = out.replace(
      /!\[([^\]]*)\]\(([^)\s]+)\)/g,
      (_m, alt: string, url: string) => {
        const resolved = options.resolveImageUrl
          ? options.resolveImageUrl(url)
          : url;
        return SAFE_URL.test(resolved) ||
          resolved.startsWith('data:image/') ||
          !/^[a-z]+:/i.test(resolved)
          ? `<img alt="${escapeHtml(alt)}" src="${escapeHtml(resolved)}">`
          : escapeHtml(alt);
      },
    );
    out = out.replace(
      /\[([^\]]+)\]\(([^)\s]+)\)/g,
      (_m, text: string, url: string) => {
        if (policy === 'strip' || /^\s*javascript:/i.test(url)) return text;
        return `<a href="${escapeHtml(url)}" data-link-policy="${policy}">${text}</a>`;
      },
    );
    out = out
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/(?<!\*)\*([^*]+)\*(?!\*)/g, '<em>$1</em>');
    if (options.gfm !== false)
      out = out.replace(/~~([^~]+)~~/g, '<del>$1</del>');
    return out;
}

/** Parses a GFM Markdown table starting at line index i and returns the HTML plus last index. */
function renderMarkdownTable(lines: string[], start: number, inline: (raw: string) => string): { html: string; next: number } {
  let i = start;
  const line = lines[i]!;
      const cells = (row: string): string[] =>
        row
          .replace(/^\||\|\s*$/g, '')
          .split('|')
          .map((c) => c.trim());
      const head = cells(line)
        .map((c) => `<th>${inline(c)}</th>`)
        .join('');
      i += 2;
      const rows: string[] = [];
      while (i < lines.length && /^\|.*\|\s*$/.test(lines[i]!))
        rows.push(
          `<tr>${cells(lines[i++]!)
            .map((c) => `<td>${inline(c)}</td>`)
            .join('')}</tr>`,
        );
      i -= 1;
      return { html: `<table><thead><tr>${head}</tr></thead><tbody>${rows.join('')}</tbody></table>`, next: i };
}

/** Executes renderMarkdown. */
export function renderMarkdown(
  source: string,
  options: WarDocumentViewerMarkdownOptions = {},
): string {
  const policy = options.linkPolicy ?? 'allow';
  const inline = (raw: string): string => renderMarkdownInline(raw, options, policy);
  const lines = source.replace(/\r\n?/g, '\n').split('\n');
  const html: string[] = [];
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i]!;
    if (/^```/.test(line)) {
      const code: string[] = [];
      i += 1;
      while (i < lines.length && !/^```/.test(lines[i]!))
        code.push(lines[i++]!);
      html.push(`<pre><code>${escapeHtml(code.join('\n'))}</code></pre>`);
    } else if (/^#{1,6}\s/.test(line)) {
      const level = /^#+/.exec(line)![0].length;
      html.push(`<h${level}>${inline(line.replace(/^#+\s*/, ''))}</h${level}>`);
    } else if (options.gfm !== false && /^\|.*\|\s*$/.test(line) && /^\|?\s*:?-{2,}/.test(lines[i + 1] ?? '')) {
      const table = renderMarkdownTable(lines, i, inline);
      html.push(table.html);
      i = table.next;
    } else if (/^\s*([-*+]|\d+\.)\s/.test(line)) {
      const ordered = /^\s*\d+\./.test(line);
      const items: string[] = [];
      while (i < lines.length && /^\s*([-*+]|\d+\.)\s/.test(lines[i]!))
        items.push(
          `<li>${inline(lines[i++]!.replace(/^\s*([-*+]|\d+\.)\s/, ''))}</li>`,
        );
      i -= 1;
      html.push(
        `<${ordered ? 'ol' : 'ul'}>${items.join('')}</${ordered ? 'ol' : 'ul'}>`,
      );
    } else if (line.trim()) {
      const para: string[] = [line];
      while (
        i + 1 < lines.length &&
        lines[i + 1]!.trim() &&
        !/^(#{1,6}\s|```|\s*([-*+]|\d+\.)\s|\|)/.test(lines[i + 1]!)
      )
        para.push(lines[++i]!);
      html.push(`<p>${inline(para.join(' '))}</p>`);
    }
  }
  return html.join('\n');
}

