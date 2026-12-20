import { pivotText } from './pivot-aggregators.js';
import type { PivotGridHost } from './pivot-grid-host.js';
import { normalizeRange, toHtmlTable, toTsv } from './pivot-interact.js';
import type { WarPivotGridCellTarget, WarPivotGridRange, WarPivotGridRangeInfo } from './pivot-interact.js';

/** Executes forEachSelectedCell for WarPivotGrid. */
export function handleForEachSelectedCell(host: PivotGridHost, fn: (cell: WarPivotGridCellTarget) => void): void {
  const seen = new Set<string>();
  const cells: { r: number; c: number }[] = [];
  for (const g of host.ranges)
    for (let r = g.r1; r <= g.r2; r++)
      for (let c = g.c1; c <= g.c2; c++)
        if (!seen.has(`${r}:${c}`)) {
          seen.add(`${r}:${c}`);
          cells.push({ r, c });
        }
  cells.sort((a, b) => a.r - b.r || a.c - b.c);
  for (const p of cells) {
    const t = host.describeCoord(p);
    if (t) fn(t);
  }
}

/** Executes paintSelection for WarPivotGrid. */
export function handlePaintSelection(host: PivotGridHost): void {
  const live = host.describeCoord(host.active);
  if (live) host.activeDesc = live;
  const body = [...(host.shadowRoot?.querySelectorAll('tbody tr') ?? [])];
  body.forEach((tr, _i, _a, r = host.liOf(tr)) =>
    [...tr.querySelectorAll('td')].forEach((td, c) => {
      const sel = host.isSelected(r, c);
      td.toggleAttribute('data-selected', sel);
      if (sel) td.setAttribute('aria-selected', 'true');
      else td.removeAttribute('aria-selected');
      const act = host.active?.r === r && host.active.c === c;
      td.toggleAttribute('data-active', act);
      td.setAttribute('tabindex', act ? '0' : '-1');
      td.toggleAttribute(
        'data-flash',
        host.flash?.r === r && host.flash.c === c,
      );
    }),
  );
  const m = host.shadowRoot?.querySelector<HTMLElement>('.context-menu');
  if (m && host.menu) {
    const w = (m.offsetWidth || 160) + 8;
    const h = (m.offsetHeight || 200) + 8;
    const vw = window.innerWidth || 1024;
    const vh = window.innerHeight || 768;
    m.style.setProperty(
      'inset-inline-start',
      `${Math.max(0, Math.min(host.menu.x, vw - w))}px`,
    );
    m.style.setProperty(
      'inset-block-start',
      `${Math.max(0, Math.min(host.menu.y, vh - h))}px`,
    );
  }
}

/** Executes selectionMatrix for WarPivotGrid. */
export function handleSelectionMatrix(host: PivotGridHost): string[][] {
  const o = host.clipboard ?? {};
  const mode = o.valueFormat ?? o.valueMode ?? 'formatted';
  const incl = o.includeTotals !== false;
  if (!host.ranges.length) return [];
  const r1 = Math.min(...host.ranges.map((g) => g.r1));
  const r2 = Math.max(...host.ranges.map((g) => g.r2));
  const c1 = Math.min(...host.ranges.map((g) => g.c1));
  const c2 = Math.max(...host.ranges.map((g) => g.c2));
  const sep = o.pathSeparator ?? ' / ';
  const keepRows: number[] = [];
  for (let r = r1; r <= r2; r++) {
    const line = host.drawn[r] ?? [];
    if (
      !incl &&
      line.some((c, i) => i >= c1 && i <= c2 && c.kind !== 'value')
    )
      continue;
    keepRows.push(r);
  }
  const cols: number[] = [];
  for (let c = c1; c <= c2; c++) {
    const first = host.drawn[r1]?.[c];
    if (!incl && keepRows.every((r) => host.drawn[r]?.[c]?.kind !== 'value'))
      continue;
    if (first) cols.push(c);
  }
  const rowHead = (r: number) => host.drawn[r]?.[0]?.rowPath ?? [];
  const out: string[][] = [];
  const depth = Math.max(
    1,
    ...cols.map((c) => host.drawn[r1]?.[c]?.colPath.length ?? 0),
  );
  const layout = o.headerLayout ?? 'multiRow';
  if (o.includeHeaders !== false && layout !== 'none') {
    const rh = Math.max(1, ...keepRows.map((r) => rowHead(r).length));
    if (layout === 'flat')
      out.push([
        ...Array<string>(rh).fill(''),
        ...cols.map((c) =>
          [
            ...(host.drawn[r1]?.[c]?.colPath ?? []),
            host.measureCaption(host.drawn[r1]?.[c]?.vi ?? 0),
          ]
            .filter(Boolean)
            .join(sep),
        ),
      ]);
    else
      for (let d = 0; d < depth; d++)
        out.push([
          ...Array<string>(rh).fill(''),
          ...cols.map((c) => host.drawn[r1]?.[c]?.colPath[d] ?? ''),
        ]);
  }
  for (const r of keepRows) {
    const head = rowHead(r);
    const rh = Math.max(1, ...keepRows.map((x) => rowHead(x).length));
    const hcells =
      o.headerLayout === 'flat'
        ? [head.join(sep), ...Array<string>(Math.max(0, rh - 1)).fill('')]
        : [...head, ...Array<string>(Math.max(0, rh - head.length)).fill('')];
    out.push([
      ...hcells,
      ...cols.map((c) => {
        const cell = host.drawn[r]?.[c];
        if (!cell) return '';
        if (mode === 'raw')
          return cell.raw === null || cell.raw === undefined
            ? ''
            : typeof cell.raw === 'number'
              ? String(cell.raw)
              : pivotText(cell.raw);
        return cell.text;
      }),
    ]);
  }
  return out;
}

/** Executes getSelectionAsTsv for WarPivotGrid. */
export function getSelectionAsTsv(host: PivotGridHost): string {
  return toTsv(host.selectionMatrix());
}

/** Executes getSelectedRanges for WarPivotGrid. */
export function getSelectedRanges(host: PivotGridHost): WarPivotGridRangeInfo[] {
  return host.ranges.map((g) => ({
    ...g,
    from: {
      rowPath: host.drawn[g.r1]?.[g.c1]?.rowPath ?? [],
      colPath: host.drawn[g.r1]?.[g.c1]?.colPath ?? [],
    },
    to: {
      rowPath: host.drawn[g.r2]?.[g.c2]?.rowPath ?? [],
      colPath: host.drawn[g.r2]?.[g.c2]?.colPath ?? [],
    },
  }));
}

/** Executes setSelectedRanges for WarPivotGrid. */
export function setSelectedRanges(host: PivotGridHost, ranges: readonly WarPivotGridRange[]): void {
  host.ranges = ranges.map(normalizeRange);
  const last = host.ranges[host.ranges.length - 1];
  if (last) {
    host.active = { r: last.r2, c: last.c2 };
    host.anchor = { r: last.r1, c: last.c1 };
  }
  host.emit('selection-change', { ranges: host.getSelectedRanges() });
  host.requestUpdate();
}

/** Executes copySelection for WarPivotGrid. */
export async function handleCopySelection(host: PivotGridHost): Promise<string> {
  const o = host.clipboard ?? {};
  if (o.enabled === false) return '';
  const mode = o.valueMode ?? 'formatted';
  let text = host.ranges.length
    ? host.getSelectionAsTsv()
    : host.matrix(mode)
        .map((l) => l.join('\t'))
        .join('\n');
  const detail = { text };
  if (!host.emit('before-copy', detail, { cancelable: true })) return '';
  text = detail.text;
  try {
    if (o.includeHtml && typeof ClipboardItem !== 'undefined') {
      const rows = text.split('\n').map((l) => l.split('\t'));
      await navigator.clipboard.write([
        new ClipboardItem({
          'text/plain': new Blob([text], { type: 'text/plain' }),
          'text/html': new Blob([toHtmlTable(rows)], { type: 'text/html' }),
        }),
      ]);
    } else await navigator.clipboard?.writeText(text);
  } catch {
    /* the clipboard is not available */
  }
  host.emit('copied', {
    text,
    html: o.includeHtml
      ? toHtmlTable(text.split('\n').map((l) => l.split('\t')))
      : undefined,
  });
  return text;
}

/** Executes getSelectedRange for WarPivotGrid. */
export function getSelectedRange(host: PivotGridHost): WarPivotGridRangeInfo | undefined {
  return host.getSelectedRanges()[0];
}
