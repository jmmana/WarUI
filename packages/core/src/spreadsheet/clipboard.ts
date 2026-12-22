/**
 * A block of cells on the clipboard, as TSV and as an HTML table. Reading HTML
 * parses it inside an inert template and keeps text only.
 */
import { quoteTsv } from '../grid/clipboard-copy.js';
import { htmlCells, parseClipboardTsv } from '../grid/clipboard-paste.js';

export const maxPasteCells = 200_000;

const escapeHtml = (text: string): string =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

export const toTsv = (rows: readonly (readonly string[])[]): string =>
  rows.map((row) => row.map(quoteTsv).join('\t')).join('\n');

export const toHtmlTable = (rows: readonly (readonly string[])[]): string =>
  `<table>${rows
    .map(
      (row) =>
        `<tr>${row
          .map((text) => `<td>${escapeHtml(text).replaceAll('\n', '<br>')}</td>`)
          .join('')}</tr>`,
    )
    .join('')}</table>`;

/** The texts pasted, from the HTML table when there is one, else from TSV. */
export function readClipboard(
  html: string,
  text: string,
  doc: Document,
): string[][] {
  if (text.length + html.length > maxPasteCells * 100) return [];
  const rows = /<table[\s>]/i.test(html)
    ? htmlCells(html, doc)
    : parseClipboardTsv(text);
  return rows.reduce((n, row) => n + row.length, 0) > maxPasteCells ? [] : rows;
}
