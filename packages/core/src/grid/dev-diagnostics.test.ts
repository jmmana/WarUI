// @vitest-environment node
import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import {
  createDiagnostics,
  exportDiagnosticsJson,
  type PerformanceLike,
} from './dev-diagnostics.js';

interface Row {
  id: string;
  n: number;
}
const makeRows = (count = 10): Row[] =>
  Array.from({ length: count }, (_, i) => ({ id: `r${i}`, n: count - i }));
const make = (extra: object = {}, rows: Row[] = makeRows()) =>
  createGrid<Row>({
    batching: 'sync',
    rows,
    columns: [
      { id: 'id', field: 'id', sortable: true },
      { id: 'n', field: 'n', sortable: true },
    ],
    getRowId: (row) => row.id,
    ...extra,
  });
const fakePerf = () => {
  const marks: string[] = [];
  const perf: PerformanceLike = {
    mark: (name) => void marks.push(name),
    clearMarks: (name) => {
      for (let i = marks.length - 1; i >= 0; i--)
        if (marks[i] === name) marks.splice(i, 1);
    },
  };
  return { perf, marks };
};

it('disabled diagnostics call no clock, mark nothing and record nothing', () => {
  const now = vi.fn(() => 0);
  const { perf, marks } = fakePerf();
  const mark = vi.spyOn(perf, 'mark');
  const d = createDiagnostics({ now, performance: perf });
  let sum = 0;
  for (let i = 0; i < 100_000; i++) sum += d.time('x', () => 1);
  d.checkVersion(5);
  d.checkVersion(1);
  d.checkTabStops(3);
  expect(sum).toBe(100_000);
  expect(now).not.toHaveBeenCalled();
  expect(mark).not.toHaveBeenCalled();
  expect(marks).toEqual([]);
  expect(d.getReport().violations).toEqual([]);
  expect(d.getStageTimings()).toEqual([]);
});

it('records stage timings and wargrid: marks, and clears marks on dispose', () => {
  let t = 0;
  const { perf, marks } = fakePerf();
  const d = createDiagnostics({
    enabled: true,
    performance: perf,
    now: () => (t += 5),
  });
  d.time('filter', () => undefined);
  d.time('filter', () => undefined);
  d.time('sort', () => undefined);
  expect(d.getStageTimings().find((s) => s.stage === 'filter')).toMatchObject({
    count: 2,
    totalMs: 10,
  });
  expect(marks.length).toBeGreaterThan(0);
  expect(marks.every((m) => m.startsWith('wargrid:'))).toBe(true);
  d.dispose();
  expect(marks).toEqual([]);
  expect(d.isEnabled()).toBe(false);
});

it('works when the Performance API is unavailable or throws', () => {
  const none = createDiagnostics({ enabled: true, performance: null });
  none.time('x', () => 1);
  expect(none.getReport().marks).toEqual([]);
  expect(none.getStageTimings()).toHaveLength(1);
  const broken = createDiagnostics({
    enabled: true,
    performance: {
      mark() {
        throw new Error('nope');
      },
    },
  });
  expect(() => broken.time('x', () => 1)).not.toThrow();
});

it('reports multiple tab stops, duplicate ids and version regressions', () => {
  const d = createDiagnostics({ enabled: true });
  d.checkTabStops(1);
  d.checkTabStops(2);
  d.checkRowIds(['a', 'b']);
  d.checkRowIds(['a', 'b', 'a']);
  d.checkVersion(3);
  d.checkVersion(4);
  d.checkVersion(2);
  expect(d.getReport().violations.map((v) => v.code)).toEqual([
    'multiple-tab-stops',
    'duplicate-row-id',
    'version-regression',
  ]);
});

it('detects user row mutation and a mutating valueGetter naming the column', () => {
  const d = createDiagnostics({ enabled: true });
  const rows: Row[] = [{ id: 'a', n: 1 }];
  d.snapshotRows(rows, () => 'a');
  d.verifyRows(rows, () => 'a');
  expect(d.getReport().violations).toEqual([]);
  (rows[0] as Row).n = 2;
  d.verifyRows(rows, () => 'a');
  expect(d.getReport().violations[0]).toMatchObject({
    code: 'row-mutated',
    rowId: 'a',
  });
  d.checkGetter('n', rows[0] as Row, () => 5);
  d.checkGetter('bad', rows[0] as Row, () => {
    (rows[0] as Row).n = 99;
    return 1;
  });
  expect(d.getReport().violations[1]).toMatchObject({
    code: 'getter-mutated-row',
    columnId: 'bad',
  });
});

it('attributes a violation inside a plugin hook to that plugin', () => {
  const d = createDiagnostics({ enabled: true });
  d.attribute('my-plugin', () => d.checkTabStops(2));
  d.checkTabStops(2);
  const [first, second] = d.getReport().violations;
  expect(first?.pluginId).toBe('my-plugin');
  expect(second?.pluginId).toBeUndefined();
});

it('a throwing onViolation listener never breaks the grid', () => {
  const d = createDiagnostics({
    enabled: true,
    onViolation: () => {
      throw new Error('listener');
    },
  });
  expect(() => d.checkTabStops(2)).not.toThrow();
});

it('createGrid: devMode off exposes empty diagnostics and toggles at runtime', () => {
  const api = make();
  api.setSort([{ columnId: 'n', direction: 'asc' }]);
  expect(api.getVisibleRows()).toHaveLength(10);
  expect(api.getDiagnostics()).toMatchObject({
    enabled: false,
    stageTimings: [],
  });
  api.setDevMode(true);
  api.setSort([{ columnId: 'n', direction: 'desc' }]);
  api.getVisibleRows();
  expect(api.getDiagnostics().enabled).toBe(true);
  expect(api.getStageTimings().map((s) => s.stage)).toContain('rowModel');
  api.reportRenderFrame(4);
  expect(api.getDiagnostics().frameTimings.count).toBe(1);
  api.setDevMode(false);
  expect(api.getStageTimings()).toEqual([]);
  api.dispose();
});

it('createGrid: a mutating valueGetter emits diagnostics:invariantViolation naming the column', () => {
  const rows = makeRows();
  const api = createGrid<Row>({
    batching: 'sync',
    devMode: true,
    rows,
    getRowId: (row) => row.id,
    columns: [
      {
        id: 'bad',
        valueGetter: (row) => {
          row.n += 1;
          return row.n;
        },
        sortable: true,
      },
    ],
  });
  const seen = vi.fn();
  api.on('diagnostics:invariantViolation', seen);
  api.setSort([{ columnId: 'bad', direction: 'asc' }]);
  api.getVisibleRows();
  expect(seen).toHaveBeenCalledWith(
    expect.objectContaining({ code: 'getter-mutated-row', columnId: 'bad' }),
  );
});

it('createGrid: in-place mutation of a user row is reported after the next commit', () => {
  const rows = makeRows();
  const api = make({ devMode: true }, rows);
  const seen = vi.fn();
  api.on('diagnostics:invariantViolation', seen);
  (rows[0] as Row).n = 1234;
  api.setSort([{ columnId: 'n', direction: 'asc' }]);
  expect(seen).toHaveBeenCalledWith(
    expect.objectContaining({ code: 'row-mutated' }),
  );
});

it('createGrid: a plugin hook violation is attributed to the plugin', async () => {
  const rows = makeRows();
  const api = createGrid<Row>({
    batching: 'sync',
    devMode: true,
    rows,
    getRowId: (row) => row.id,
    columns: [{ id: 'n', field: 'n' }],
  });
  await api.registerPlugin({
    id: 'p1',
    version: '1.0.0',
    setup: () => api.reportTabStops(2),
  });
  expect(api.getDiagnostics().violations[0]).toMatchObject({
    code: 'multiple-tab-stops',
    pluginId: 'p1',
  });
});

it('performs no network activity and exports JSON locally', () => {
  const sent = vi.fn();
  vi.stubGlobal('fetch', sent);
  vi.stubGlobal('XMLHttpRequest', sent);
  vi.stubGlobal('WebSocket', sent);
  const api = make({ devMode: true });
  api.setSort([{ columnId: 'n', direction: 'asc' }]);
  api.getVisibleRows();
  const json = exportDiagnosticsJson(api.getDiagnostics());
  expect(JSON.parse(json)).toHaveProperty('stageTimings');
  expect(sent).not.toHaveBeenCalled();
  vi.unstubAllGlobals();
  const source = readFileSync(
    new URL('./dev-diagnostics.ts', import.meta.url),
    'utf8',
  );
  expect(source).not.toMatch(
    /\b(fetch|XMLHttpRequest|sendBeacon|WebSocket|EventSource|import\()/,
  );
});

it('reports the same violation only once until cleared', () => {
  const onViolation = vi.fn();
  const d = createDiagnostics({ enabled: true, onViolation });
  for (let i = 0; i < 1000; i++)
    d.checkGetter('c', { a: 1 } as object, () => 1);
  d.checkTabStops(2);
  d.checkTabStops(2);
  expect(onViolation).toHaveBeenCalledTimes(1);
  d.clear();
  d.checkTabStops(2);
  expect(onViolation).toHaveBeenCalledTimes(2);
});
