/**
 * TSV and HTML table text of the clipboard, shared by the grid and the
 * spreadsheet so that neither downloads the other's code.
 */
import { createGridHtmlSanitizer } from './trusted-cell-html.js';

/** Quotes a TSV field when it holds a tab, line break or quote. */
export function quoteTsv(text: string): string {
  return /[\t\r\n"]/u.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

/** Parses tab-separated text, honoring quoted fields with tabs, quotes and line breaks. */
export function parseClipboardTsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  let atStart = true;
  for (let i = 0; i < text.length; i++) {
    const ch = text.charAt(i);
    if (quoted) {
      if (ch !== '"') field += ch;
      else if (text.charAt(i + 1) === '"') {
        field += '"';
        i++;
      } else quoted = false;
      continue;
    }
    if (ch === '"' && atStart) {
      quoted = true;
      atStart = false;
    } else if (ch === '\t') {
      row.push(field);
      field = '';
      atStart = true;
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text.charAt(i + 1) === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      atStart = true;
    } else {
      field += ch;
      atStart = false;
    }
  }
  if (field !== '' || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

/** The texts of the rows of an HTML table; the markup is parsed inertly. */
export function htmlCells(html: string, doc: Document): string[][] {
  const sanitize = createGridHtmlSanitizer({
    allowedTags: ['br', 'p', 'span', 'b', 'i', 'strong', 'em', 'code'],
  });
  const holder = doc.createElement('div');
  // The table is parsed inertly; only cell text is read, from sanitized output.
  const template = doc.createElement('template');
  template.innerHTML = html;
  const out: string[][] = [];
  for (const tr of Array.from(template.content.querySelectorAll('tr'))) {
    const line: string[] = [];
    for (const cell of Array.from(tr.querySelectorAll('td, th'))) {
      holder.replaceChildren(sanitize(cell.innerHTML, doc).fragment);
      line.push(holder.textContent ?? '');
    }
    out.push(line);
  }
  if (out.length) return out;
  holder.replaceChildren(sanitize(html, doc).fragment);
  return parseClipboardTsv(holder.textContent ?? '');
}
