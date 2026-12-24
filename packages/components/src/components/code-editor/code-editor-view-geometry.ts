import { getBridge } from './code-editor-shared.js';
import type { CodeEditorHost } from './code-editor-bridge.js';
import { getLineColumn } from './code-editor-position.js';

/** The painted row of a 0-based line, when it is painted. */
function getRow(host: CodeEditorHost, line: number): HTMLElement | undefined {
  const rows = host.renderRoot.querySelectorAll<HTMLElement>('.row');
  const first = Number(rows[0]?.firstElementChild?.textContent ?? 1) - 1;
  return rows[line - first];
}

/** Where a column of a painted row is, on screen. */
function measureColumn(row: HTMLElement, column: number): DOMRect | undefined {
  const holder = row.lastElementChild!;
  const walker = row.ownerDocument.createTreeWalker(holder, 4);
  let left = column;
  let last: Text | undefined;
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    last = node as Text;
    if (left <= last.length) break;
    left -= last.length;
  }
  const range = row.ownerDocument.createRange();
  if (!last) return holder.getBoundingClientRect?.();
  range.setStart(last, Math.min(left, last.length));
  range.collapse(true);
  return range.getBoundingClientRect?.();
}

/** Where the caret is on screen. */
export function getCaretRect(host: CodeEditorHost): DOMRect | undefined {
  const { text, end } = getBridge(host).state();
  const at = getLineColumn(text, end);
  const row = getRow(host, at.line);
  return row ? measureColumn(row, at.column) : undefined;
}

/** Scrolls the text area so that a line and column can be seen. */
export function applyReveal(
  host: CodeEditorHost,
  line: number,
  column: number,
): void {
  const input = getBridge(host).input();
  if (!input) return;
  const height = 20;
  const row = host.wrap ? getRow(host, line) : undefined;
  const top = row ? row.offsetTop : line * height;
  if (
    top < input.scrollTop ||
    top > input.scrollTop + input.clientHeight - height * 2
  )
    input.scrollTop = Math.max(0, top - input.clientHeight / 2);
  getBridge(host).paint();
  const painted = getRow(host, line);
  const rect = painted ? measureColumn(painted, column) : undefined;
  if (!rect || host.wrap) return;
  const box = input.getBoundingClientRect();
  if (rect.left > box.right - 32)
    input.scrollLeft += rect.left - box.right + box.width / 3;
  else if (rect.left < box.left + 48)
    input.scrollLeft -= box.left - rect.left + box.width / 3;
  getBridge(host).paint();
}
