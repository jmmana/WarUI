/**
 * Spreadsheet interactions on `<war-grid>` (GRID-A12): a cell range by drag,
 * Shift+click or Shift+arrows; copy and paste as tab-separated text; Ctrl+D and
 * Ctrl+R to fill; Delete to clear; and the count, sum and average of the range.
 */
import { parseClipboardTsv } from './clipboard-paste.js';
import { quoteTsv, serializeRawValue } from './clipboard-copy.js';

export interface WarGridSpreadsheetOptions {
  /** Pasting writes into editable columns. Defaults to true. */
  readonly paste?: boolean;
  /** Ctrl/Cmd+D fills down, Ctrl/Cmd+R fills right. Defaults to true. */
  readonly fill?: boolean;
  /** Delete and Backspace clear the editable cells. Defaults to true. */
  readonly clear?: boolean;
  /** Count, sum and average over the grid. Defaults to true. */
  readonly summary?: boolean;
}

export interface WarGridRangeDetail {
  readonly rowIds: readonly string[];
  readonly columnIds: readonly string[];
  readonly cells: number;
  /** Of the numeric cells in the range. */
  readonly sum: number | undefined;
  readonly average: number | undefined;
}

export interface SpreadsheetWrite {
  readonly rowId: string;
  readonly columnId: string;
  readonly text: string;
}

export interface SpreadsheetHost {
  readonly frame: HTMLElement;
  readonly grid: HTMLElement;
  /** Ids of the rows and visible columns, in the order drawn. */
  readonly rowIds: () => readonly string[];
  readonly columnIds: () => readonly string[];
  readonly value: (rowId: string, columnId: string) => unknown;
  readonly editable: (columnId: string) => boolean;
  /** Writes a block of typed texts; `anchor` is its top left cell. */
  readonly write: (
    cells: readonly SpreadsheetWrite[],
    anchor: { rowId: string; columnId: string },
    block: string,
  ) => void;
  readonly changed: (range: WarGridRangeDetail | undefined) => void;
  readonly summaryText: (range: WarGridRangeDetail) => string;
}

interface Point {
  readonly row: number;
  readonly col: number;
}

export function mountElementSpreadsheet(
  options: WarGridSpreadsheetOptions,
  host: SpreadsheetHost,
): () => void {
  const { grid, frame } = host;
  const doc = frame.ownerDocument;
  let anchor: Point | undefined;
  let focus: Point | undefined;
  let dragging = false;

  const summary = doc.createElement('div');
  summary.className = 'wg-range-summary';
  summary.setAttribute('role', 'status');
  summary.hidden = true;
  frame.append(summary);

  const box = () => {
    if (!anchor || !focus) return undefined;
    return {
      top: Math.min(anchor.row, focus.row),
      bottom: Math.max(anchor.row, focus.row),
      left: Math.min(anchor.col, focus.col),
      right: Math.max(anchor.col, focus.col),
    };
  };
  const range = () => {
    const at = box();
    if (!at) return undefined;
    return {
      rowIds: host.rowIds().slice(at.top, at.bottom + 1),
      columnIds: host.columnIds().slice(at.left, at.right + 1),
    };
  };
  const paint = () => {
    const at = box();
    const many = at && (at.top !== at.bottom || at.left !== at.right);
    for (const line of grid.querySelectorAll<HTMLElement>('[data-row]')) {
      const row = Number(line.dataset['row']);
      for (const cell of line.querySelectorAll<HTMLElement>('[data-col]')) {
        const col = Number(cell.dataset['col']);
        const inside =
          !!many &&
          row >= at.top &&
          row <= at.bottom &&
          col >= at.left &&
          col <= at.right;
        if (cell.classList.contains('wg-range') !== inside)
          cell.classList.toggle('wg-range', inside);
      }
    }
  };
  const report = () => {
    paint();
    const current = range();
    const cells = current
      ? current.rowIds.length * current.columnIds.length
      : 0;
    if (!current || cells < 2) {
      summary.hidden = true;
      host.changed(undefined);
      return;
    }
    let sum = 0;
    let count = 0;
    for (const rowId of current.rowIds)
      for (const columnId of current.columnIds) {
        const value = host.value(rowId, columnId);
        if (typeof value === 'number' && Number.isFinite(value)) {
          sum += value;
          count++;
        }
      }
    const detail: WarGridRangeDetail = {
      ...current,
      cells,
      sum: count ? sum : undefined,
      average: count ? sum / count : undefined,
    };
    summary.hidden = options.summary === false;
    summary.textContent = host.summaryText(detail);
    host.changed(detail);
  };
  const clearRange = () => {
    if (!anchor) return;
    anchor = focus = undefined;
    report();
  };

  const pointOf = (target: EventTarget | null): Point | undefined => {
    const cell = (target as Element | null)?.closest?.<HTMLElement>(
      '[role=gridcell]',
    );
    const line = cell?.closest<HTMLElement>('[data-row]');
    if (!cell || !line) return undefined;
    return {
      row: Number(line.dataset['row']),
      col: Number(cell.dataset['col']),
    };
  };
  const inEditor = (target: EventTarget | null) =>
    !!(target as Element | null)?.closest?.('input, select, textarea');

  const down = (event: PointerEvent) => {
    if (event.button !== 0 || inEditor(event.target)) return;
    const point = pointOf(event.target);
    if (!point) return;
    // Shift+click would otherwise select page text.
    if (event.shiftKey) event.preventDefault();
    anchor = event.shiftKey && anchor ? anchor : point;
    focus = point;
    dragging = true;
    report();
  };
  const over = (event: PointerEvent) => {
    if (!dragging) return;
    const point = pointOf(event.target);
    if (!point || (point.row === focus?.row && point.col === focus?.col))
      return;
    doc.getSelection()?.removeAllRanges();
    focus = point;
    report();
  };
  const up = () => {
    dragging = false;
  };

  const activePoint = (): Point | undefined => pointOf(doc.activeElement);

  /** The texts of the range, row by row. */
  const texts = () => {
    const current = range();
    return current?.rowIds.map((rowId) =>
      current.columnIds.map((columnId) =>
        serializeRawValue(host.value(rowId, columnId)),
      ),
    );
  };
  const write = (pick: (r: number, c: number) => string | undefined) => {
    const current = range();
    if (!current) return;
    const cells: SpreadsheetWrite[] = [];
    const block = current.rowIds.map((rowId, r) =>
      current.columnIds.map((columnId, c) => {
        const next = pick(r, c);
        const text = next ?? serializeRawValue(host.value(rowId, columnId));
        if (next !== undefined && host.editable(columnId))
          cells.push({ rowId, columnId, text });
        return quoteTsv(text);
      }),
    );
    if (cells.length)
      host.write(
        cells,
        { rowId: current.rowIds[0]!, columnId: current.columnIds[0]! },
        block.map((line) => line.join('\t')).join('\n'),
      );
    report();
  };

  const keys = (event: KeyboardEvent) => {
    if (inEditor(event.target)) return;
    const arrow = /^Arrow(Up|Down|Left|Right)$/.exec(event.key)?.[1];
    const ctrl = event.ctrlKey || event.metaKey;
    if (arrow && event.shiftKey && !ctrl && !event.altKey) {
      const from = focus ?? activePoint();
      if (!from) return;
      anchor ??= from;
      const rtl = getComputedStyle(grid).direction === 'rtl' ? -1 : 1;
      const row = from.row + (arrow === 'Down' ? 1 : arrow === 'Up' ? -1 : 0);
      const col =
        from.col + rtl * (arrow === 'Right' ? 1 : arrow === 'Left' ? -1 : 0);
      focus = {
        row: Math.min(Math.max(row, 0), host.rowIds().length - 1),
        col: Math.min(Math.max(col, 0), host.columnIds().length - 1),
      };
      event.preventDefault();
      event.stopPropagation();
      report();
      return;
    }
    const current = range();
    const letter = event.key.toLowerCase();
    if (ctrl && options.fill !== false && current) {
      const source = texts()!;
      if (letter === 'd' && current.rowIds.length > 1) {
        event.preventDefault();
        write((r, c) => (r ? source[0]![c] : undefined));
        return;
      }
      if (letter === 'r' && current.columnIds.length > 1) {
        event.preventDefault();
        write((r, c) => (c ? source[r]![0] : undefined));
        return;
      }
    }
    if (
      options.clear !== false &&
      (event.key === 'Delete' || event.key === 'Backspace') &&
      current
    ) {
      event.preventDefault();
      event.stopPropagation();
      write(() => '');
      return;
    }
    if (arrow || event.key === 'Escape') clearRange();
  };

  const copy = (event: ClipboardEvent) => {
    const lines = texts();
    if (!lines || inEditor(event.target)) return;
    event.preventDefault();
    event.clipboardData?.setData(
      'text/plain',
      lines.map((line) => line.map(quoteTsv).join('\t')).join('\n'),
    );
  };
  const paste = (event: ClipboardEvent) => {
    if (options.paste === false || inEditor(event.target)) return;
    const block = parseClipboardTsv(
      event.clipboardData?.getData('text/plain') ?? '',
    );
    const point = box();
    const start = point ? { row: point.top, col: point.left } : activePoint();
    if (!block.length || !start) return;
    event.preventDefault();
    event.stopPropagation();
    const single = block.length === 1 && block[0]!.length === 1;
    // One value fills the range; a block spreads from its top left cell.
    if (!single || !point) {
      anchor = start;
      focus = {
        row: Math.min(start.row + block.length - 1, host.rowIds().length - 1),
        col: Math.min(
          start.col + Math.max(...block.map((line) => line.length)) - 1,
          host.columnIds().length - 1,
        ),
      };
    }
    write((r, c) => (single ? block[0]![0] : block[r]?.[c]));
  };

  const observer = new (doc.defaultView ?? window).MutationObserver(paint);
  observer.observe(grid, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['class'],
  });
  grid.addEventListener('pointerdown', down);
  grid.addEventListener('pointerover', over);
  doc.addEventListener('pointerup', up);
  // On the frame in the capture phase: before the grid's own keys and paste.
  frame.addEventListener('keydown', keys, true);
  frame.addEventListener('copy', copy, true);
  frame.addEventListener('paste', paste, true);
  return () => {
    observer.disconnect();
    grid.removeEventListener('pointerdown', down);
    grid.removeEventListener('pointerover', over);
    doc.removeEventListener('pointerup', up);
    frame.removeEventListener('keydown', keys, true);
    frame.removeEventListener('copy', copy, true);
    frame.removeEventListener('paste', paste, true);
    summary.remove();
  };
}
