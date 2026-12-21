import { type TimeGridCell, formatDisplayTime, parseTimeText, type TimeGridReport, type TimeGridChange } from './time-grid-parsing.js';
import { TimeGridNavigation } from './time-grid-navigation.js';



export class TimeGridModel extends TimeGridNavigation {
  // ---- F16 / F17 / F18: clipboard ---------------------------------------------

  copy(
    cells: readonly TimeGridCell[],
    format: 'display' | 'value' | ((v: string | null) => string) = 'value',
    options: { hour12?: boolean; html?: boolean } = {},
  ): { text: string; html?: string } {
    const text1 = (c: TimeGridCell) => {
      const v = this.value(c);
      return typeof format === 'function'
        ? format(v)
        : format === 'display'
          ? formatDisplayTime(v, options.hour12 ?? true)
          : (v ?? '');
    };
    const text = cells.map(text1).join('\n');
    if (!options.html) return { text };
    const html = `<table>${cells
      .map(
        (c) =>
          `<tr><td data-value="${this.value(c) ?? ''}">${text1(c)}</td></tr>`,
      )
      .join('')}</table>`;
    return { text, html };
  }


  /** Pastes one text into one cell; false and a `pasteRejected` event when it is not a time. */
  paste(
    text: string,
    cell = this.current,
    options: { step?: number } = {},
  ): boolean {
    const value = parseTimeText(
      text,
      options.step ? { step: options.step } : {},
    );
    const snapped = value !== undefined && parseTimeText(text) !== value;
    if (value === undefined || !this.isEditable(cell)) {
      this.emit('pasteRejected', { ...cell, text });
      return false;
    }
    const change = { ...cell, oldValue: this.value(cell), newValue: value };
    this.write(change);
    this.record([change]);
    this.emit('afterCellEdit', { ...change, snapped });
    return true;
  }


  /** Sorts one pasted cell into the applied or rejected list. */
  protected collectPasteCell(
    part: string,
    row: number,
    column: string,
    extendRows: boolean,
    applied: TimeGridChange[],
    rejected: Array<TimeGridReport['rejected'][number]>,
  ): void {
      const value = parseTimeText(part);
      const out = row >= this.rows.length && !extendRows;
      const cell = { row, column };
      if (out)
        rejected.push({
          row,
          column,
          text: part,
          reason: 'outside the grid',
        });
      else if (value === undefined)
        rejected.push({ row, column, text: part, reason: 'not a time' });
      else if (row < this.rows.length && !this.isEditable(cell))
        rejected.push({ row, column, text: part, reason: 'not editable' });
      else
        applied.push({
          row,
          column,
          oldValue: this.rows[row]?.[column] ?? null,
          newValue: value,
        });
  }

  /** Writes the accepted pasted changes and records them for undo. */
  protected applyPasted(applied: TimeGridChange[]): void {
    for (const change of applied) {
      while (this.rows.length <= change.row)
        this.rows.push(Object.fromEntries(this.columns.map((c) => [c, null])));
      this.write(change);
    }
    this.lastPaste = applied;
    if (applied.length > 0) this.record(applied);
  }

  /** Pastes lines (and tab separated columns) from the anchor cell. */
  pasteRange(
    text: string,
    anchor = this.current,
    options: {
      policy?: 'atomic' | 'partial';
      extendRows?: boolean;
      beforeRangePaste?: (text: string) => boolean;
    } = {},
  ): TimeGridReport {
    const policy = options.policy ?? 'partial';
    const lines = text.split(/\r?\n/).filter((l) => l !== '');
    const startColumn = this.columns.indexOf(anchor.column);
    const applied: TimeGridChange[] = [];
    const rejected: {
      row: number;
      column: string;
      text: string;
      reason: string;
    }[] = [];
    if (options.beforeRangePaste?.(text) === false)
      return { applied, rejected };
    lines.forEach((line, i) =>
      line.split('\t').forEach((part, j) => {
        const row = anchor.row + i;
        const column = this.columns[startColumn + j];
        if (column === undefined) return;
        this.collectPasteCell(part, row, column, !!options.extendRows, applied, rejected);
      }),
    );
    if (policy === 'atomic' && rejected.length > 0) {
      const report = { applied: [], rejected };
      this.emit('afterRangePaste', report);
      return report;
    }
    this.applyPasted(applied);
    const report = { applied, rejected };
    this.emit('afterRangePaste', report);
    return report;
  }
}
