import { afterEach, describe, expect, it, vi } from 'vitest';
import { createClipboardCopy, serializeRawValue } from './clipboard-copy.js';
import { createCsvExport } from './csv-export.js';
import { createGrid } from './create-grid.js';
import { createGridPersistence } from './privacy-persistence.js';
import { createGridSecurityEvents } from './security-events.js';
import { createSensitiveColumns } from './sensitive-columns.js';

const SSN = '900-00-0001';
type Row = { id: string; name: string; ssn: string; email: string };
const rows: Row[] = [
  { id: 'r1', name: 'Ada', ssn: SSN, email: 'ada@example.test' },
  { id: 'r2', name: 'Bob', ssn: '900-00-0002', email: 'bob@example.test' },
];
const columns = [
  { id: 'ssn', sensitive: true, label: 'national ID' },
  {
    id: 'email',
    sensitive: true,
    maskFormatter: (v: unknown) => `***${String(v).slice(-4)}`,
  },
];

afterEach(() => vi.useRealTimers());

const mount = (
  opts: Partial<Parameters<typeof createSensitiveColumns>[0]> = {},
) => {
  const status = document.createElement('div');
  const sc = createSensitiveColumns({
    columns,
    statusElement: status,
    ...opts,
  });
  const cell = document.createElement('td');
  document.body.append(cell);
  sc.renderCell(cell, 'r1', 'ssn', SSN, 'Ada');
  return { sc, cell, status };
};

describe('masked rendering', () => {
  it('AC1: raw value is in no text, attribute or hidden node; default mask hides length', () => {
    const { cell } = mount();
    expect(cell.outerHTML).not.toContain(SSN);
    expect(cell.outerHTML).not.toContain('900');
    expect(cell.textContent).toContain('•••••');
    expect(cell.querySelector('[role="img"]')?.getAttribute('aria-label')).toBe(
      'hidden value',
    );
    expect(cell.querySelector('button')?.getAttribute('aria-label')).toBe(
      'Reveal national ID for row Ada',
    );
  });

  it('maskFormatter controls exactly what shows', () => {
    const sc = createSensitiveColumns({ columns });
    expect(sc.maskValue('email', 'ada@example.test')).toBe('***test');
    expect(sc.maskValue('name', 'Ada')).toBe('Ada');
  });
});

describe('reveal', () => {
  it('AC2: allowed reveal fires the callback with row and column, then shows only that cell', () => {
    const cb = vi.fn();
    const { sc, cell, status } = mount({ onSensitiveReveal: cb });
    const other = document.createElement('td');
    sc.renderCell(other, 'r2', 'ssn', '900-00-0002', 'Bob');
    expect(sc.reveal('r1', 'ssn')).toBe(true);
    expect(cb).toHaveBeenCalledTimes(1);
    expect(cb.mock.calls[0]?.[0]).toMatchObject({
      rowId: 'r1',
      columnId: 'ssn',
      mode: 'per-cell',
    });
    expect(JSON.stringify(cb.mock.calls)).not.toContain(SSN);
    expect(cell.outerHTML).toContain(SSN);
    expect(other.outerHTML).not.toContain('900-00-0002');
    expect(status.textContent).toBe('Revealed national ID for row Ada');
    expect(status.textContent).not.toContain(SSN);
  });

  it('AC2: returning false or calling deny cancels and the DOM never holds the value', () => {
    for (const handler of [() => false, (e: { deny(): void }) => e.deny()]) {
      const { sc, cell, status } = mount({ onSensitiveReveal: handler });
      expect(sc.reveal('r1', 'ssn')).toBe(false);
      expect(cell.outerHTML).not.toContain(SSN);
      expect(sc.isRevealed('r1', 'ssn')).toBe(false);
      expect(status.textContent).toBe('Reveal denied for national ID');
    }
  });

  it('button click reveals and keeps focus in the cell', () => {
    const { cell } = mount();
    cell.querySelector('button')?.click();
    expect(cell.textContent).toBe(SSN);
    expect(document.activeElement).toBe(cell.querySelector('span'));
  });

  it("revealMode 'none' never reveals and shows no button", () => {
    const sc = createSensitiveColumns({
      columns: [{ id: 'ssn', sensitive: true, revealMode: 'none' }],
    });
    const cell = document.createElement('td');
    sc.renderCell(cell, 'r1', 'ssn', SSN);
    expect(cell.querySelector('button')).toBeNull();
    expect(sc.reveal('r1', 'ssn')).toBe(false);
    expect(cell.outerHTML).not.toContain(SSN);
  });

  it("revealMode 'column' reveals every row with one callback", () => {
    const cb = vi.fn();
    const sc = createSensitiveColumns({
      columns: [{ id: 'ssn', sensitive: true, revealMode: 'column' }],
      onSensitiveReveal: cb,
    });
    const a = document.createElement('td');
    const b = document.createElement('td');
    sc.renderCell(a, 'r1', 'ssn', SSN);
    sc.renderCell(b, 'r2', 'ssn', '900-00-0002');
    sc.reveal('r1', 'ssn');
    expect(cb).toHaveBeenCalledTimes(1);
    expect(cb.mock.calls[0]?.[0]).not.toHaveProperty('rowId', 'r1');
    expect(a.textContent).toBe(SSN);
    expect(b.textContent).toBe('900-00-0002');
  });

  it('bridges to security events as sensitive-reveal without the value', () => {
    const seen: unknown[] = [];
    const events = createGridSecurityEvents({
      onSecurityEvent: (e) => seen.push(e),
    });
    const { sc } = mount({ securityEvents: events });
    sc.reveal('r1', 'ssn');
    expect(seen).toHaveLength(1);
    expect(seen[0]).toMatchObject({ type: 'sensitive-reveal' });
    expect(JSON.stringify(seen)).not.toContain(SSN);
  });
});

describe('re-masking', () => {
  it('AC4: re-masks after the timeout', () => {
    vi.useFakeTimers();
    const onRemask = vi.fn();
    const { sc, cell } = mount({ revealTimeoutMs: 1000, onRemask });
    sc.reveal('r1', 'ssn');
    expect(cell.outerHTML).toContain(SSN);
    vi.advanceTimersByTime(1001);
    expect(cell.outerHTML).not.toContain(SSN);
    expect(onRemask).toHaveBeenCalledWith('r1', 'ssn');
  });

  it('AC4: re-masks on scroll-out and on explicit remask', () => {
    const { sc, cell } = mount();
    sc.reveal('r1', 'ssn');
    sc.onScrollOut(['r1']);
    expect(cell.outerHTML).not.toContain(SSN);
    expect(sc.isRevealed('r1', 'ssn')).toBe(false);
    const again = mount();
    again.sc.reveal('r1', 'ssn');
    again.sc.remask();
    expect(again.cell.outerHTML).not.toContain(SSN);
  });

  it('timeout 0 keeps the value until remask, and dispose clears timers', () => {
    vi.useFakeTimers();
    const { sc, cell } = mount({ revealTimeoutMs: 0 });
    sc.reveal('r1', 'ssn');
    vi.advanceTimersByTime(10 ** 7);
    expect(cell.outerHTML).toContain(SSN);
    sc.dispose();
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('export, clipboard, print', () => {
  const api = createGrid<Row>({
    rows,
    getRowId: (r) => r.id,
    columns: [
      { id: 'name', field: 'name' },
      { id: 'ssn', field: 'ssn' },
      { id: 'email', field: 'email' },
    ],
  });
  const sc = createSensitiveColumns({ columns });

  it('AC3: CSV export omits sensitive columns by default and includes them explicitly', () => {
    const base = { format: 'csv' as const, includeHeader: true };
    const safe = createCsvExport(sc.exportGrid(api), rows, base).text;
    expect(safe).not.toContain('900-00-000');
    expect(safe).not.toContain('example.test');
    expect(safe).not.toContain('ssn');
    expect(safe).toContain('Ada');
    const masked = createCsvExport(
      sc.exportGrid(api, { whenExcluded: 'mask' }),
      rows,
      base,
    ).text;
    expect(masked).toContain('•••••');
    expect(masked).toContain('***test');
    expect(masked).not.toContain('900-00-000');
    const full = createCsvExport(
      sc.exportGrid(api, { includeSensitive: true }),
      rows,
      base,
    ).text;
    expect(full).toContain(SSN);
  });

  it('AC3: clipboard copy blanks sensitive cells unless included', async () => {
    const make = (includeSensitive: boolean) =>
      createClipboardCopy(api, {
        selection: {
          getSelectedRanges: () => [
            { startRow: 0, endRow: 1, startColumn: 0, endColumn: 2 },
          ],
        },
        clipboard: {
          serializeCell: (ctx) =>
            ctx.columnId === 'name'
              ? serializeRawValue(ctx.value)
              : sc.clipboardSerializeCell({ includeSensitive })(ctx),
        },
        writeClipboard: () => undefined,
      });
    const safe = await make(false).copySelection();
    expect(safe.plain).toBe('Ada\t\t\nBob\t\t');
    expect(safe.html).not.toContain('900-00');
    const full = await make(true).copySelection();
    expect(full.plain).toContain(SSN);
  });

  it('exportColumns and maskRowForExport filter print rows', () => {
    expect(
      sc.exportColumns([{ id: 'name' }, { id: 'ssn' }]).map((c) => c.id),
    ).toEqual(['name']);
    expect(sc.maskRowForExport(rows[0]!)).toEqual({ id: 'r1', name: 'Ada' });
    expect(sc.maskRowForExport(rows[0]!, { whenExcluded: 'mask' }).ssn).toBe(
      '•••••',
    );
    expect(sc.maskRowForExport(rows[0]!, { includeSensitive: true }).ssn).toBe(
      SSN,
    );
  });

  it('AC3: persistence never stores sensitive filter values (with createGridPersistence)', () => {
    const map = new Map<string, string>();
    const storage = {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => void map.set(k, v),
      removeItem: (k: string) => void map.delete(k),
    };
    const p = createGridPersistence({
      namespace: 'a',
      storage,
      enabled: true,
      include: { filterValues: true },
      excludeFilterValues: false,
    });
    const state = {
      query: {
        filter: {
          ssn: { operator: 'equals', value: SSN },
          name: { operator: 'contains', value: 'Ada' },
        },
      },
      expandedGroups: [`ssn=${SSN}`],
    };
    p.save(sc.stripPersistedState(state, { groupedColumnIds: ['ssn'] }));
    const text = [...map.values()].join('');
    expect(text).not.toContain(SSN);
    expect(text).toContain('Ada');
    const loaded = p.load();
    expect(loaded.ok && loaded.state.query?.filter?.ssn).toEqual({
      operator: 'equals',
    });
    expect(loaded.ok && loaded.state.expandedGroups).toBeUndefined();
  });
});

describe('edge cases', () => {
  const sc = createSensitiveColumns({ columns });
  it('sorting and filtering use raw values while display stays masked', () => {
    const sorted = sc.sortRows(rows, (r) => r.ssn, 'desc');
    expect(sorted.map((r) => r.id)).toEqual(['r2', 'r1']);
    expect(sc.filterRows(rows, (r) => r.ssn, '0002').map((r) => r.id)).toEqual([
      'r2',
    ]);
    const cell = document.createElement('td');
    sc.renderCell(cell, 'r2', 'ssn', '900-00-0002');
    expect(cell.outerHTML).not.toContain('0002');
  });

  it('group header labels are masked', () => {
    expect(sc.groupLabel('ssn', SSN)).toBe('•••••');
    expect(sc.groupLabel('email', 'ada@example.test')).toBe('***test');
    expect(sc.groupLabel('name', 'Ada')).toBe('Ada');
  });

  it('screen readers: the mask is an image labelled "hidden value", with no inline style', () => {
    const { cell } = mount();
    const mask = cell.querySelector('span');
    expect(mask?.getAttribute('role')).toBe('img');
    expect(mask?.getAttribute('aria-label')).toBe('hidden value');
    expect(cell.querySelector('[style]')).toBeNull();
  });

  it('copies rows for export without touching prototypes', () => {
    const row = JSON.parse(
      '{"name":"Ada","__proto__":{"polluted":true}}',
    ) as object;
    const { sc } = mount();
    const out = sc.maskRowForExport(row);
    expect(Object.getPrototypeOf(out)).toBe(Object.prototype);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });
});
