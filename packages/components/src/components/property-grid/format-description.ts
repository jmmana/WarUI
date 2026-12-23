/**
 * A description as text or, with `descriptionFormat: 'markdown'`, with bold,
 * italic, code and links. Everything is text in a template: no HTML is read.
 */
import { html, type TemplateResult } from 'lit';

const MARKS =
  /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\((?:https?:\/\/|mailto:)[^\s)]+\))/g;

function formatPiece(piece: string): TemplateResult | string {
  if (piece.startsWith('**'))
    return html`<strong>${piece.slice(2, -2)}</strong>`;
  if (piece.startsWith('*')) return html`<em>${piece.slice(1, -1)}</em>`;
  if (piece.startsWith('`')) return html`<code>${piece.slice(1, -1)}</code>`;
  const link = /^\[([^\]]+)\]\((.+)\)$/.exec(piece)!;
  return html`<a href=${link[2]!} target="_blank" rel="noopener noreferrer"
    >${link[1]}</a
  >`;
}

/** The nodes of a markdown description; other addresses stay as text. */
export function formatMarkdown(text: string): (TemplateResult | string)[] {
  // Odd positions are what the expression matched.
  return text
    .split(MARKS)
    .map((piece, i) => (i % 2 ? formatPiece(piece) : piece));
}
