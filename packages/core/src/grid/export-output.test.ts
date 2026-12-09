// @vitest-environment node
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import { ExportCancelledError, exportMimeTypes } from './export-output.js';

const rows = Array.from({ length: 2000 }, (_, index) => ({
  id: index,
  name: `row ${index}`,
}));
const make = (count = 3) =>
  createGrid({
    rows: rows.slice(0, count),
    getRowId: ({ id }) => id,
    batching: 'sync',
    columns: [
      { id: 'id', field: 'id' },
      { id: 'name', field: 'name' },
    ],
  });

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it('resolves with blob, file name, MIME type, row count and warnings', async () => {
  const result = await make().runExport({ format: 'csv', output: 'blob' });
  expect(result.rowCount).toBe(3);
  expect(result.fileName).toBe('export.csv');
  expect(result.mimeType).toBe('text/csv;charset=utf-8');
  expect(result.warnings).toEqual([]);
  expect(await result.blob!.text()).toBe('id,name\r\n0,row 0\r\n1,row 1\r\n2,row 2');
  expect(result.text).toBeUndefined();
});

it('returns text for string output and rejects it for binary formats', async () => {
  const grid = make();
  const result = await grid.runExport({ format: 'json', output: 'string' });
  expect(result.text).toContain('"row 0"');
  expect(result.mimeType).toBe('application/json');
  await expect(grid.runExport({ format: 'xlsx', output: 'string' })).rejects.toThrow(
    /"string" output is not available for the binary "xlsx" format/u,
  );
});

it('lists the default MIME types and respects an override', async () => {
  expect(exportMimeTypes).toMatchObject({
    csv: 'text/csv;charset=utf-8',
    json: 'application/json',
    xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    pdf: 'application/pdf',
  });
  const xlsx = await make().runExport({ format: 'xlsx', output: 'blob' });
  expect(xlsx.mimeType).toBe(exportMimeTypes.xlsx);
  const custom = await make().runExport({ format: 'csv', output: 'blob', mimeType: 'text/plain' });
  expect(custom.mimeType).toBe('text/plain');
  expect(custom.blob!.type).toBe('text/plain');
});

it('hands chunks to onChunk for text and binary payloads', async () => {
  const grid = createGrid({
    rows: [{ id: 1, name: 'é'.repeat(150_000) }],
    getRowId: ({ id }) => id,
    columns: [{ id: 'name', field: 'name' }],
  });
  const chunks: { size: number; last: boolean }[] = [];
  const result = await grid.runExport({
    format: 'csv',
    output: 'callback',
    onChunk: (chunk, info) => {
      chunks.push({ size: chunk.length, last: info.last });
    },
  });
  expect(chunks.length).toBeGreaterThan(1);
  expect(chunks.filter((chunk) => chunk.last)).toHaveLength(1);
  expect(chunks.at(-1)?.last).toBe(true);
  expect(chunks.reduce((sum, chunk) => sum + chunk.size, 0)).toBe(150_000 + 'name\r\n'.length);
  expect(result.blob).toBeUndefined();
  const binary: Uint8Array[] = [];
  await grid.runExport({
    format: 'xlsx',
    output: 'callback',
    onChunk: (chunk) => {
      binary.push(chunk as Uint8Array);
    },
  });
  expect(binary[0]).toBeInstanceOf(Uint8Array);
  await expect(grid.runExport({ format: 'csv', output: 'callback' })).rejects.toThrow(/onChunk/u);
});

it('downloads without popups and revokes every object URL', async () => {
  vi.useFakeTimers();
  const created: string[] = [];
  const revoked: string[] = [];
  const clicks: string[] = [];
  vi.stubGlobal('URL', {
    createObjectURL: () => {
      const url = `blob:${created.length}`;
      created.push(url);
      return url;
    },
    revokeObjectURL: (url: string) => revoked.push(url),
  });
  vi.stubGlobal('document', {
    createElement: () => ({
      click() {
        clicks.push((this as unknown as { download: string }).download);
      },
    }),
  });
  const grid = make();
  await Promise.all([1, 2, 3, 4, 5].map(() => grid.runExport({ format: 'csv', fileName: 'a' })));
  await vi.runAllTimersAsync();
  expect(clicks).toEqual(Array(5).fill('a.csv'));
  expect(created).toHaveLength(5);
  expect(revoked.sort()).toEqual([...created].sort());
});

it('falls back to a Blob with a warning without DOM download support', async () => {
  const result = await make().runExport({ format: 'csv' });
  expect(result.blob).toBeInstanceOf(Blob);
  expect(result.warnings).toEqual([{ code: 'download-unavailable' }]);
});

it('rejects with an AbortError when the signal is already aborted', async () => {
  const controller = new AbortController();
  controller.abort();
  await expect(
    make().runExport({ format: 'csv', output: 'blob', signal: controller.signal }),
  ).rejects.toMatchObject({ name: 'AbortError' });
});

// ---- F16 lifecycle ----

beforeEach(() => undefined);

it('fires exportStart before processing and applies option edits', async () => {
  const grid = make();
  const order: string[] = [];
  grid.on('exportStart', (event) => {
    order.push('start');
    event.options.columns = ['name'];
    event.options.fileName = 'edited';
  });
  grid.on('exportProgress', () => order.push('progress'));
  grid.on('exportComplete', () => order.push('complete'));
  const result = await grid.runExport({ format: 'csv', output: 'string' });
  expect(result.text).toBe('name\r\nrow 0\r\nrow 1\r\nrow 2');
  expect(result.fileName).toBe('edited.csv');
  expect(order[0]).toBe('start');
  expect(order.at(-1)).toBe('complete');
  expect(order).toContain('progress');
});

it('rejects with ExportCancelledError when exportStart prevents the default', async () => {
  const grid = make();
  const errors: unknown[] = [];
  grid.on('exportStart', (event) => event.preventDefault());
  grid.on('exportError', (event) => errors.push(event));
  const complete = vi.fn();
  grid.on('exportComplete', complete);
  await expect(grid.runExport({ format: 'csv', output: 'string' })).rejects.toBeInstanceOf(ExportCancelledError);
  expect(errors).toMatchObject([{ reason: 'cancelled', format: 'csv' }]);
  expect(complete).not.toHaveBeenCalled();
});

it('awaits async handlers and surfaces thrown errors as exportError', async () => {
  const grid = make();
  const seen: string[] = [];
  grid.on('exportStart', (event) => {
    event.waitUntil(
      new Promise((resolve) => setTimeout(resolve, 5)).then(() => {
        event.options.includeHeader = false;
        seen.push('async');
      }),
    );
  });
  const result = await grid.runExport({ format: 'csv', output: 'string' });
  expect(seen).toEqual(['async']);
  expect(result.text?.startsWith('0,row 0')).toBe(true);
  const failing = make();
  const errors: unknown[] = [];
  failing.on('exportStart', () => {
    throw new Error('denied');
  });
  failing.on('exportError', (event) => errors.push(event));
  await expect(failing.runExport({ format: 'csv', output: 'string' })).rejects.toThrow('denied');
  expect(errors).toMatchObject([{ reason: 'failed' }]);
});

it('reports progress at least every 10 percent for large exports', async () => {
  const grid = make(2000);
  const percents: number[] = [];
  grid.on('exportProgress', ({ percent, processedRows, totalRows }) => {
    expect(totalRows).toBe(2000);
    expect(processedRows).toBeLessThanOrEqual(2000);
    percents.push(percent);
  });
  await grid.runExport({ format: 'csv', output: 'blob' });
  expect(percents.at(-1)).toBe(100);
  const sorted = [...percents].sort((a, b) => a - b);
  for (let index = 1; index < sorted.length; index++)
    expect(sorted[index]! - sorted[index - 1]!).toBeLessThanOrEqual(10);
  expect(sorted[0]).toBeLessThanOrEqual(10);
});

it('aborts mid-processing and fires exportError with reason aborted', async () => {
  const grid = make(2000);
  const controller = new AbortController();
  const reasons: string[] = [];
  grid.on('exportProgress', ({ percent }) => {
    if (percent >= 40) controller.abort();
  });
  grid.on('exportError', (event) => {
    if ('reason' in event) reasons.push(event.reason);
  });
  const complete = vi.fn();
  grid.on('exportComplete', complete);
  await expect(
    grid.runExport({ format: 'csv', output: 'blob', signal: controller.signal }),
  ).rejects.toMatchObject({ name: 'AbortError' });
  expect(reasons).toEqual(['aborted']);
  expect(complete).not.toHaveBeenCalled();
});

it('exportComplete reports format, scope, rowCount, duration and warnings', async () => {
  const grid = make();
  const completed: unknown[] = [];
  grid.on('exportComplete', (event) => completed.push(event));
  grid.setSelection([]);
  await grid.runExport({ format: 'csv', output: 'string', scope: 'selected' });
  expect(completed).toMatchObject([
    {
      format: 'csv',
      scope: 'selected',
      rowCount: 0,
      warnings: [{ code: 'empty-selection' }],
    },
  ]);
  expect((completed[0] as { durationMs: number }).durationMs).toBeGreaterThanOrEqual(0);
});
