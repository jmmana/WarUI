/**
 * Spreadsheet interactions on `<war-grid>` (GRID-A12): a cell range by drag,
 * Shift+click or Shift+arrows; copy and paste as tab-separated text; Ctrl+D and
 * Ctrl+R to fill; Delete to clear; and the count, sum and average of the range.
 */
import { parseClipboardTsv } from './clipboard-paste.js';
import { quoteTsv, serializeRawValue } from './clipboard-copy.js';
import { detectSeries } from './series-detection.js';
import { protectSpreadsheetValue } from './spreadsheet-formulas.js';

export interface WarGridSpreadsheetOptions {
  /** Pasting writes into editable columns. Defaults to true. */
  readonly paste?: boolean;
  /** Ctrl/Cmd+D fills down, Ctrl/Cmd+R fills right. Defaults to true. */
  readonly fill?: boolean;
  /** Delete and Backspace clear the editable cells. Defaults to true. */
  readonly clear?: boolean;
  /** Count, sum and average over the grid. Defaults to true. */
  readonly summary?: boolean;
  /** What the summary shows. Defaults to count, sum and average. */
  readonly aggregates?: readonly (
    'count' | 'sum' | 'average' | 'min' | 'max'
  )[];
  /** Ctrl/Cmd+X copies the range and clears its editable cells. Defaults to true. */
  readonly cut?: boolean;
  /** Ctrl/Cmd+A selects every cell. Defaults to true. */
  readonly selectAll?: boolean;
  /**
   * A handle on the range corner: drag it to copy or continue a series, double
   * click it to fill down beside the neighbouring data. Defaults to true.
   */
  readonly fillHandle?: boolean;
  /** Copied text that looks like a formula gets a leading quote. Defaults to true. */
  readonly formulaGuard?: boolean;
  /** Ctrl/Cmd+click on a header selects the whole column; Shift extends. Defaults to true. */
  readonly headerSelect?: boolean;
  /** Keeps a drag or Shift+arrow range on one axis: its rows or its columns. */
  readonly axis?: 'rows' | 'columns';
  /** Scrolls the grid while a drag is near its edge. `speed` is pixels per move. */
  readonly autoScroll?:
    boolean | { readonly edge?: number; readonly speed?: number };
  /** Draws one outline around the range, with a thicker edge on its corner (class `wg-range-edge-*`). */
  readonly marquee?: boolean;
  /** Marks the headers of the columns in the range (class `wg-range-head`). */
  readonly highlightHeaders?: boolean;
  /** Speaks the range after each change in a polite live region. */
  readonly announce?: boolean;
  /** Copy adds an HTML table, and paste reads one, for Excel and Google Sheets. Defaults to true. */
  readonly interop?: boolean;
}

/** The range from code (`<war-grid>.rangeApi`). Rows and columns are counted from 0. */
export interface WarGridRangeApi {
  select(range: {
    readonly top: number;
    readonly left: number;
    readonly bottom?: number;
    readonly right?: number;
  }): void;
  /** The selected rows and columns, or undefined when nothing is selected. */
  get():
    { rowIds: readonly string[]; columnIds: readonly string[] } | undefined;
  clear(): void;
}

export interface WarGridRangeDetail {
  readonly rowIds: readonly string[];
  readonly columnIds: readonly string[];
  readonly cells: number;
  /** Of the numeric cells in the range. */
  readonly sum: number | undefined;
  readonly average: number | undefined;
  readonly min: number | undefined;
  readonly max: number | undefined;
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
  /** The formula text of a cell, when it holds one. Set with `formulas`. */
  readonly formula?: (rowId: string, columnId: string) => string | undefined;
  /** The formula as it reads once moved from one cell to another. */
  readonly shift?: (
    text: string,
    from: { rowId: string; columnId: string },
    to: { rowId: string; columnId: string },
  ) => string;
  /** Writes a block of typed texts; `anchor` is its top left cell. */
  readonly write: (
    cells: readonly SpreadsheetWrite[],
    anchor: { rowId: string; columnId: string },
    block: string,
  ) => void;
  readonly changed: (range: WarGridRangeDetail | undefined) => void;
  readonly summaryText: (range: WarGridRangeDetail) => string;
  /** Receives the range API once mounted. */
  readonly expose?: (api: WarGridRangeApi | undefined) => void;
  /** Header names of the columns, for announcements. */
  readonly columnLabel?: (columnId: string) => string;
}

interface Point {
  readonly row: number;
  readonly col: number;
}

interface Box {
  readonly top: number;
  readonly bottom: number;
  readonly left: number;
  readonly right: number;
}

/** The box stretched towards a point, along the axis it is furthest away on. */
function stretch(at: Box, to: Point): Box {
  const down = Math.max(to.row - at.bottom, 0);
  const up = Math.max(at.top - to.row, 0);
  const right = Math.max(to.col - at.right, 0);
  const left = Math.max(at.left - to.col, 0);
  return Math.max(down, up) >= Math.max(right, left)
    ? { ...at, top: at.top - up, bottom: at.bottom + down }
    : { ...at, left: at.left - left, right: at.right + right };
}

/** The value `step` cells past the end of `source`: a series, or a repeat. */
function continued(source: readonly unknown[], step: number): unknown {
  const series = detectSeries(source);
  return series ? series.at(step) : source[(step - 1) % source.length];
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

  const speaker = doc.createElement('div');
  speaker.className = 'wg-sr-only wg-range-live';
  speaker.setAttribute('role', 'status');
  if (options.announce) frame.append(speaker);

  const handle = doc.createElement('span');
  handle.className = 'wg-fill-handle';
  handle.setAttribute('aria-hidden', 'true');
  /** While the handle is dragged: the box it started on and its target. */
  let filling: { from: Box; to: Box } | undefined;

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
        if (options.marquee) {
          const edge = (name: string, on: boolean) =>
            cell.classList.toggle(`wg-range-edge-${name}`, !!many && on);
          const within =
            !!at &&
            row >= at.top &&
            row <= at.bottom &&
            col >= at.left &&
            col <= at.right;
          edge('top', within && row === at?.top);
          edge('bottom', within && row === at?.bottom);
          edge('start', within && col === at?.left);
          edge('end', within && col === at?.right);
        }
        const to = filling?.to;
        const preview =
          !!to &&
          !inside &&
          row >= to.top &&
          row <= to.bottom &&
          col >= to.left &&
          col <= to.right;
        if (cell.classList.contains('wg-fill-preview') !== preview)
          cell.classList.toggle('wg-fill-preview', preview);
        const corner =
          options.fillHandle !== false &&
          at?.bottom === row &&
          at.right === col &&
          host
            .columnIds()
            .slice(at.left, at.right + 1)
            .some(host.editable);
        if (corner && handle.parentElement !== cell) {
          cell.append(handle);
        } else if (!corner && handle.parentElement === cell) handle.remove();
        if (cell.classList.contains('wg-fill-corner') !== corner)
          cell.classList.toggle('wg-fill-corner', corner);
      }
    }
    if (!at) handle.remove();
    if (options.highlightHeaders)
      for (const head of frame.querySelectorAll<HTMLElement>('.wg-hcell')) {
        const col = Number(head.dataset['col']);
        head.classList.toggle(
          'wg-range-head',
          !!many && col >= at.left && col <= at.right,
        );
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
      if (options.announce) speaker.textContent = '';
      host.changed(undefined);
      return;
    }
    if (options.announce) {
      const label = (id: string) => host.columnLabel?.(id) ?? id;
      speaker.textContent = `${current.rowIds.length} rows, ${current.columnIds.length} columns, ${cells} cells: ${label(current.columnIds[0]!)} to ${label(current.columnIds.at(-1)!)}`;
    }
    let sum = 0;
    let count = 0;
    let min = Infinity;
    let max = -Infinity;
    for (const rowId of current.rowIds)
      for (const columnId of current.columnIds) {
        const value = host.value(rowId, columnId);
        if (typeof value === 'number' && Number.isFinite(value)) {
          sum += value;
          count++;
          min = Math.min(min, value);
          max = Math.max(max, value);
        }
      }
    const detail: WarGridRangeDetail = {
      ...current,
      cells,
      sum: count ? sum : undefined,
      average: count ? sum / count : undefined,
      min: count ? min : undefined,
      max: count ? max : undefined,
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
    if (event.target === handle) {
      const from = box()!;
      filling = { from, to: from };
      event.preventDefault();
      event.stopPropagation();
      // Touch keeps the pointer on its target, which would hide `pointerover`.
      handle.releasePointerCapture?.(event.pointerId);
      return;
    }
    const head = (event.target as Element | null)?.closest<HTMLElement>(
      '.wg-hcell',
    );
    if (
      head &&
      (event.ctrlKey || event.metaKey) &&
      options.headerSelect !== false
    ) {
      const col = Number(head.dataset['col']);
      const last = host.rowIds().length - 1;
      if (last < 0 || Number.isNaN(col)) return;
      event.preventDefault();
      anchor =
        event.shiftKey && anchor
          ? { row: 0, col: anchor.col }
          : { row: 0, col };
      focus = { row: last, col };
      report();
      return;
    }
    const point = pointOf(event.target);
    if (!point) return;
    // Shift+click would otherwise select page text.
    if (event.shiftKey) event.preventDefault();
    anchor = event.shiftKey && anchor ? anchor : point;
    focus = point;
    dragging = true;
    report();
  };
  const onAxis = (point: Point): Point =>
    !anchor
      ? point
      : options.axis === 'rows'
        ? { row: point.row, col: anchor.col }
        : options.axis === 'columns'
          ? { row: anchor.row, col: point.col }
          : point;
  const scroll = (event: PointerEvent) => {
    if (!dragging || !options.autoScroll) return;
    const own = options.autoScroll === true ? {} : options.autoScroll;
    const edge = own.edge ?? 24;
    const speed = own.speed ?? 24;
    const box = grid.getBoundingClientRect();
    if (event.clientY > box.bottom - edge) grid.scrollTop += speed;
    else if (event.clientY < box.top + edge) grid.scrollTop -= speed;
    if (event.clientX > box.right - edge) grid.scrollLeft += speed;
    else if (event.clientX < box.left + edge) grid.scrollLeft -= speed;
  };
  const over = (event: PointerEvent) => {
    scroll(event);
    const point = pointOf(event.target);
    if (filling && point) {
      filling.to = stretch(filling.from, point);
      paint();
      return;
    }
    if (!dragging) return;
    if (!point || (point.row === focus?.row && point.col === focus?.col))
      return;
    doc.getSelection()?.removeAllRanges();
    focus = onAxis(point);
    report();
  };
  /** Selects the target box and writes the cells outside the source box. */
  const fill = (from: Box, to: Box) => {
    const rows = host.rowIds();
    const columns = host.columnIds();
    const vertical = to.top !== from.top || to.bottom !== from.bottom;
    const lines = vertical
      ? columns
          .slice(from.left, from.right + 1)
          .map((columnId) =>
            rows
              .slice(from.top, from.bottom + 1)
              .map((rowId) => host.value(rowId, columnId)),
          )
      : rows
          .slice(from.top, from.bottom + 1)
          .map((rowId) =>
            columns
              .slice(from.left, from.right + 1)
              .map((columnId) => host.value(rowId, columnId)),
          );
    const formulaLines = host.formula
      ? vertical
        ? columns
            .slice(from.left, from.right + 1)
            .map((columnId) =>
              rows
                .slice(from.top, from.bottom + 1)
                .map((rowId) => host.formula!(rowId, columnId)),
            )
        : rows
            .slice(from.top, from.bottom + 1)
            .map((rowId) =>
              columns
                .slice(from.left, from.right + 1)
                .map((columnId) => host.formula!(rowId, columnId)),
            )
      : undefined;
    anchor = { row: to.top, col: to.left };
    focus = { row: to.bottom, col: to.right };
    write((r, c) => {
      const row = to.top + r;
      const col = to.left + c;
      const position = vertical ? row : col;
      const first = vertical ? from.top : from.left;
      const last = vertical ? from.bottom : from.right;
      if (position >= first && position <= last) return undefined;
      const line = vertical ? col - from.left : row - from.top;
      const source = lines[line]!;
      // A line with formulas repeats, and its references move with the cell.
      if (host.shift && formulaLines?.[line]?.some((text) => text)) {
        const length = source.length;
        const index =
          position > last
            ? (position - last - 1) % length
            : length - 1 - ((first - position - 1) % length);
        const text = formulaLines[line]?.[index];
        if (text === undefined) return serializeRawValue(source[index]);
        const origin = first + index;
        return host.shift(
          text,
          vertical
            ? { rowId: rows[origin]!, columnId: columns[col]! }
            : { rowId: rows[row]!, columnId: columns[origin]! },
          { rowId: rows[row]!, columnId: columns[col]! },
        );
      }
      const next =
        position > last
          ? continued(source, position - last)
          : continued([...source].reverse(), first - position);
      return serializeRawValue(next);
    });
  };
  const doubleClick = (event: Event) => {
    if (event.target !== handle) return;
    event.preventDefault();
    event.stopPropagation();
    const at = box()!;
    const rows = host.rowIds();
    const columns = host.columnIds();
    const beside = columns[at.left - 1] ?? columns[at.right + 1];
    let bottom = at.bottom;
    while (
      beside !== undefined &&
      bottom + 1 < rows.length &&
      serializeRawValue(host.value(rows[bottom + 1]!, beside)) !== ''
    )
      bottom++;
    if (bottom > at.bottom) fill(at, { ...at, bottom });
  };
  const up = () => {
    dragging = false;
    const done = filling;
    if (!done) return;
    filling = undefined;
    const { from, to } = done;
    if (
      to.top !== from.top ||
      to.bottom !== from.bottom ||
      to.left !== from.left ||
      to.right !== from.right
    )
      fill(from, to);
    else paint();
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
    if (
      options.selectAll !== false &&
      ctrl &&
      event.key.toLowerCase() === 'a' &&
      host.rowIds().length
    ) {
      event.preventDefault();
      event.stopPropagation();
      anchor = { row: 0, col: 0 };
      focus = {
        row: host.rowIds().length - 1,
        col: host.columnIds().length - 1,
      };
      report();
      return;
    }
    if (arrow && event.shiftKey && !event.altKey) {
      const from = focus ?? activePoint();
      if (!from) return;
      anchor ??= from;
      const rtl = getComputedStyle(grid).direction === 'rtl' ? -1 : 1;
      const rows = host.rowIds();
      const columns = host.columnIds();
      const dy = arrow === 'Down' ? 1 : arrow === 'Up' ? -1 : 0;
      const dx = rtl * (arrow === 'Right' ? 1 : arrow === 'Left' ? -1 : 0);
      const inside = (p: Point) =>
        p.row >= 0 &&
        p.row < rows.length &&
        p.col >= 0 &&
        p.col < columns.length;
      const filled = (p: Point) =>
        serializeRawValue(host.value(rows[p.row]!, columns[p.col]!)) !== '';
      const step = (p: Point) => ({ row: p.row + dy, col: p.col + dx });
      let next = step(from);
      if (!inside(next)) next = from;
      // With Ctrl/Cmd, as far as the data goes: the end of this block, or the
      // start of the next one.
      else if (ctrl) {
        const block = filled(from) && filled(next);
        while (inside(step(next))) {
          if (block ? !filled(step(next)) : filled(next)) break;
          next = step(next);
        }
      }
      focus = onAxis(next);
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
        write((r, c) => {
          if (!r) return undefined;
          const top = {
            rowId: current.rowIds[0]!,
            columnId: current.columnIds[c]!,
          };
          const text = host.formula?.(top.rowId, top.columnId);
          return text !== undefined && host.shift
            ? host.shift(text, top, {
                rowId: current.rowIds[r]!,
                columnId: top.columnId,
              })
            : source[0]![c];
        });
        return;
      }
      if (letter === 'r' && current.columnIds.length > 1) {
        event.preventDefault();
        write((r, c) => {
          if (!c) return undefined;
          const left = {
            rowId: current.rowIds[r]!,
            columnId: current.columnIds[0]!,
          };
          const text = host.formula?.(left.rowId, left.columnId);
          return text !== undefined && host.shift
            ? host.shift(text, left, {
                rowId: left.rowId,
                columnId: current.columnIds[c]!,
              })
            : source[r]![0];
        });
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

  /** The range as tab-separated text, with formula-like strings quoted. */
  let copied:
    | {
        text: string;
        rowIds: readonly string[];
        columnIds: readonly string[];
        formulas: (string | undefined)[][];
      }
    | undefined;
  const clipboardText = () => {
    const current = range();
    if (current && host.formula) {
      // Remembered so that pasting this very text moves its formulas.
      copied = {
        text: '',
        rowIds: current.rowIds,
        columnIds: current.columnIds,
        formulas: current.rowIds.map((rowId) =>
          current.columnIds.map((columnId) => host.formula!(rowId, columnId)),
        ),
      };
    }
    const text = current?.rowIds
      .map((rowId) =>
        current.columnIds
          .map((columnId) => {
            const value = host.value(rowId, columnId);
            const text = serializeRawValue(value);
            return quoteTsv(
              typeof value === 'string' && options.formulaGuard !== false
                ? String(
                    protectSpreadsheetValue(text, { formulaGuard: 'prefix' }),
                  )
                : text,
            );
          })
          .join('\t'),
      )
      .join('\n');
    if (copied && text !== undefined) copied.text = text;
    return text;
  };
  const copy = (event: ClipboardEvent) => {
    const text = clipboardText();
    if (text === undefined || inEditor(event.target)) return;
    event.preventDefault();
    event.clipboardData?.setData('text/plain', text);
    if (options.interop !== false)
      event.clipboardData?.setData('text/html', htmlTable(text));
  };
  const cut = (event: ClipboardEvent) => {
    if (options.cut === false || !range() || inEditor(event.target)) return;
    copy(event);
    event.stopPropagation();
    write(() => '');
  };
  const paste = (event: ClipboardEvent) => {
    if (options.paste === false || inEditor(event.target)) return;
    const plain = event.clipboardData?.getData('text/plain') ?? '';
    const html =
      options.interop !== false && !plain
        ? (event.clipboardData?.getData('text/html') ?? '')
        : '';
    const block = html ? tableCells(html, doc) : parseClipboardTsv(plain);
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
    const memory =
      copied &&
      host.shift &&
      event.clipboardData?.getData('text/plain') === copied.text
        ? copied
        : undefined;
    const pasted = (r: number, c: number) => {
      const text = single ? block[0]![0] : block[r]?.[c];
      const at = range();
      const sr = single ? 0 : r;
      const sc = single ? 0 : c;
      const source = memory?.formulas[sr]?.[sc];
      const to = { rowId: at?.rowIds[r], columnId: at?.columnIds[c] };
      return memory && source !== undefined && to.rowId && to.columnId
        ? host.shift!(
            source,
            { rowId: memory.rowIds[sr]!, columnId: memory.columnIds[sc]! },
            { rowId: to.rowId, columnId: to.columnId },
          )
        : text;
    };
    write(pasted);
  };

  host.expose?.({
    select(next) {
      const rows = host.rowIds().length;
      const columns = host.columnIds().length;
      if (!rows || !columns) return;
      const clamp = (n: number, max: number) => Math.max(0, Math.min(n, max));
      anchor = {
        row: clamp(next.top, rows - 1),
        col: clamp(next.left, columns - 1),
      };
      focus = {
        row: clamp(next.bottom ?? next.top, rows - 1),
        col: clamp(next.right ?? next.left, columns - 1),
      };
      report();
    },
    get: () => range(),
    clear: clearRange,
  });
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
  frame.addEventListener('cut', cut, true);
  frame.addEventListener('dblclick', doubleClick, true);
  frame.addEventListener('paste', paste, true);
  return () => {
    observer.disconnect();
    grid.removeEventListener('pointerdown', down);
    grid.removeEventListener('pointerover', over);
    doc.removeEventListener('pointerup', up);
    frame.removeEventListener('keydown', keys, true);
    frame.removeEventListener('copy', copy, true);
    frame.removeEventListener('cut', cut, true);
    frame.removeEventListener('dblclick', doubleClick, true);
    frame.removeEventListener('paste', paste, true);
    summary.remove();
    speaker.remove();
    handle.remove();
    host.expose?.(undefined);
  };
}

const escapeHtml = (text: string) =>
  text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** The tab-separated block as an HTML table, which Excel and Google Sheets keep as cells. */
function htmlTable(tsv: string): string {
  const lines = parseClipboardTsv(tsv);
  return `<table>${lines
    .map(
      (line) =>
        `<tr>${line
          .map((cell) => `<td>${escapeHtml(cell).replace(/\n/g, '<br>')}</td>`)
          .join('')}</tr>`,
    )
    .join('')}</table>`;
}

/** The cell texts of the first table in some HTML, read inertly: nothing is rendered or run. */
function tableCells(html: string, doc: Document): string[][] {
  const template = doc.createElement('template');
  template.innerHTML = html;
  return Array.from(template.content.querySelectorAll('tr')).map((tr) =>
    Array.from(tr.querySelectorAll('td, th')).map((cell) => {
      for (const br of Array.from(cell.querySelectorAll('br')))
        br.replaceWith('\n');
      return cell.textContent ?? '';
    }),
  );
}
