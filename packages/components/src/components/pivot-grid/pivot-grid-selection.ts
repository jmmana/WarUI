import type { PivotGridHost } from './pivot-grid-host.js';
import type { WarPivotGridMemberAxis } from './pivot-grid-state-types.js';
import { normalizeRange } from './pivot-interact.js';
import type { WarPivotGridCellTarget } from './pivot-interact.js';

/** Executes clearSelection for WarPivotGrid. */
export function handleClearSelection(host: PivotGridHost): void {
  host.ranges = [];
  host.anchor = undefined;
  host.emit('selection-change', { ranges: [] });
  host.requestUpdate();
}

/** Executes selectMember for WarPivotGrid. */
export function handleSelectMember(host: PivotGridHost, axis: WarPivotGridMemberAxis, path: readonly string[], options: { additive?: boolean } = {},): void {
  const incl = host.selection?.headerIncludesTotals ?? false;
  const hits: { r: number; c: number }[] = [];
  host.drawn.forEach((line, r) =>
    line.forEach((cell, c) => {
      const p = axis === 'rows' ? cell.rowPath : cell.colPath;
      if (!path.every((k, i) => p[i] === k)) return;
      if (!incl && cell.kind !== 'value') return;
      hits.push({ r, c });
    }),
  );
  const ranges = hits.map((h) => ({ r1: h.r, c1: h.c, r2: h.r, c2: h.c }));
  host.ranges = options.additive ? [...host.ranges, ...ranges] : ranges;
  host.emit('selection-change', {
    ranges: host.getSelectedRanges(),
    member: { axis, path },
  });
  host.requestUpdate();
}

/** Executes isSelected for WarPivotGrid. */
export function isSelected(host: PivotGridHost, r: number, c: number): boolean {
  return host.ranges.some(
    (g) => r >= g.r1 && r <= g.r2 && c >= g.c1 && c <= g.c2,
  );
}

/** Executes selectCell for WarPivotGrid. */
export function handleSelectCell(host: PivotGridHost, r: number, c: number, extend: boolean, add: boolean,): void {
  const mode = host.selection?.mode ?? 'none';
  if (mode === 'none') return;
  const prev = host.describeCoord(host.active);
  if (extend && host.anchor && mode !== 'cell') {
    const rg = normalizeRange({
      r1: host.anchor.r,
      c1: host.anchor.c,
      r2: r,
      c2: c,
    });
    host.ranges = [
      ...(add && mode === 'multiRange' ? host.ranges.slice(0, -1) : []),
      rg,
    ];
  } else {
    host.anchor = { r, c };
    const rg = { r1: r, c1: c, r2: r, c2: c };
    host.ranges = add && mode === 'multiRange' ? [...host.ranges, rg] : [rg];
  }
  host.active = { r, c };
  host.emit('active-cell-change', {
    previous: prev,
    next: host.describeCoord(host.active),
  });
  host.emit('selection-change', { ranges: host.getSelectedRanges() });
  host.requestUpdate();
}

/** Executes getActiveCell for WarPivotGrid. */
export function getActiveCell(host: PivotGridHost): WarPivotGridCellTarget | undefined {
  const live = host.describeCoord(host.active);
  if (live || !host.active) return live;
  return {
    area: 'data',
    rowPath: host.activeDesc?.rowPath ?? [],
    colPath: host.activeDesc?.colPath ?? [],
    row: host.active.r,
    col: host.active.c,
  };
}

/** Executes setActiveCell for WarPivotGrid. */
export function setActiveCell(host: PivotGridHost, row: number, col: number): boolean {
  if (!host.drawn[row]?.[col]) return false;
  if ((host.selection?.mode ?? 'none') === 'none') return false;
  host.selectCell(row, col, false, false);
  return true;
}

/** Executes activeInside for WarPivotGrid. */
export function handleActiveInside(host: PivotGridHost): Element | null {
  try {
    return host.shadowRoot?.activeElement ?? document.activeElement;
  } catch {
    return null;
  }
}
