import { GridConfigError } from './create-grid.js';

export interface EnhancedRow {
  readonly id: string;
  readonly cells: readonly string[];
  /** Allowlisted data attributes of the <tr>, by mapped name. */
  readonly attributes: Readonly<Record<string, string>>;
}

export interface EnhancedTableData {
  readonly caption: string | undefined;
  readonly headers: readonly string[];
  readonly rows: readonly EnhancedRow[];
  readonly warnings: readonly string[];
}

export interface EnhanceTableOptions {
  /** Maps allowlisted `data-*` attribute names on <tr> to row attribute names. Others are ignored. */
  readonly attributeMap?: Readonly<Record<string, string>>;
  /** Called with the parsed data once; render the grid from it. */
  readonly onEnhanced?: (data: EnhancedTableData) => void;
}

export interface EnhancedTable {
  readonly data: EnhancedTableData;
  readonly host: HTMLElement;
  /** Puts the original table back at the same document position. */
  restore(): void;
  readonly enhanced: boolean;
}

/**
 * Reads a static table (header cells, body text in order, allowlisted data
 * attributes) and replaces it with a host element. Cell content is imported
 * as text (`textContent`), never markup. `restore()` returns the original
 * table node to the same position and removes the host.
 */
export function enhanceTable(
  table: HTMLTableElement,
  options: EnhanceTableOptions = {},
): EnhancedTable {
  if (!table?.parentNode)
    throw new GridConfigError('table', 'must be attached to a document');
  const doc = table.ownerDocument;
  const warnings: string[] = [];
  const map = options.attributeMap ?? {};
  const cellsOf = (tr: Element) =>
    Array.from(tr.children).filter((c) =>
      /^(TD|TH)$/i.test(c.tagName),
    ) as HTMLTableCellElement[];
  const firstRow = table.querySelector('tr');
  const headRow =
    table.querySelector('thead tr') ??
    (firstRow && cellsOf(firstRow).every((c) => /^TH$/i.test(c.tagName))
      ? firstRow
      : null);
  const headers = headRow
    ? cellsOf(headRow).map((c) => c.textContent?.trim() ?? '')
    : [];
  let bodies: Element[] = Array.from(table.querySelectorAll('tbody'));
  if (bodies.length === 0) bodies = [table];
  const seenIds = new Set<string>();
  const rows: EnhancedRow[] = [];
  let spanWarned = false;
  for (const body of bodies) {
    for (const tr of Array.from(body.querySelectorAll(':scope > tr'))) {
      if (tr === headRow) continue;
      const cells = cellsOf(tr);
      for (const c of cells) {
        if (
          !spanWarned &&
          (Number(c.getAttribute('colspan') ?? 1) > 1 ||
            Number(c.getAttribute('rowspan') ?? 1) > 1)
        ) {
          warnings.push(
            'colspan/rowspan are not supported; spanned cells import as single cells',
          );
          spanWarned = true;
        }
      }
      let id = tr.id || `row-${rows.length}`;
      if (seenIds.has(id)) {
        warnings.push(`duplicate id "${id}" replaced`);
        id = `row-${rows.length}`;
      }
      seenIds.add(id);
      const attributes: Record<string, string> = {};
      for (const [attr, name] of Object.entries(map)) {
        const value = tr.getAttribute(attr);
        if (value !== null) attributes[name] = value;
      }
      rows.push({
        id,
        cells: cells.map((c) => c.textContent?.trim() ?? ''),
        attributes,
      });
    }
  }
  const data: EnhancedTableData = {
    caption: table.querySelector('caption')?.textContent?.trim() || undefined,
    headers,
    rows,
    warnings,
  };
  const host = doc.createElement('div');
  if (data.caption) host.setAttribute('aria-label', data.caption);
  const marker = doc.createComment('warui-enhance-table');
  const parent = table.parentNode;
  parent.insertBefore(marker, table);
  parent.removeChild(table);
  parent.insertBefore(host, marker);
  let enhanced = true;
  options.onEnhanced?.(data);
  return {
    data,
    host,
    get enhanced() {
      return enhanced;
    },
    restore() {
      if (!enhanced) return;
      enhanced = false;
      marker.parentNode?.insertBefore(table, marker);
      marker.remove();
      host.remove();
    },
  };
}
