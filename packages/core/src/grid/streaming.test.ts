// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { createGrid, type ColumnDef } from './create-grid.js';
import { parseCsv } from './csv-import.js';
import { createStreamDecoder } from './stream-codec.js';
import {
  handleStreamRequest,
  startStreamWorker,
  type StreamWorkerLike,
  type StreamWorkerRequest,
} from './stream-worker.js';
import {
  runStreamingExport,
  StreamExportError,
  type ExportDataSource,
  type ExportFetchRequest,
  type StreamExportResult,
} from './streaming-export.js';
import { streamImport } from './streaming-import.js';
import { parseXlsxImport } from './xlsx-import.js';
import { readZip } from './zip-read.js';

type Row = {
  id: number;
  name: string;
  amount: number;
  when: Date;
  tags: string[];
  ok: boolean;
};

const person = (i: number): Row => ({
  id: i,
  name: i % 7 === 0 ? `=cmd|${i}; "quoted",\nline` : `row ${i}`,
  amount: i * 1.5,
  when: new Date(Date.UTC(2024, 0, 1 + (i % 28), 8)),
  tags: [`t${i % 3}`],
  ok: i % 2 === 0,
});
const people = (count: number, offset = 0) =>
  Array.from({ length: count }, (_, i) => person(i + offset));
const columns: ColumnDef<Row>[] = [
  { id: 'id', field: 'id' },
  { id: 'name', field: 'name', header: 'Name' },
  { id: 'amount', field: 'amount' },
  { id: 'when', field: 'when' },
  { id: 'tags', field: 'tags' },
  { id: 'ok', field: 'ok' },
];
const make = (count = 50) =>
  createGrid<Row>({
    rows: people(count),
    getRowId: ({ id }) => String(id),
    batching: 'sync',
    columns,
  });

function concat(parts: readonly Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

function collect() {
  const parts: Uint8Array[] = [];
  return {
    parts,
    onChunk: (chunk: string | Uint8Array) => {
      parts.push(
        typeof chunk === 'string' ? new TextEncoder().encode(chunk) : chunk.slice(),
      );
    },
    bytes: () => concat(parts),
    text: () =>
      new TextDecoder('utf-8', { ignoreBOM: true }).decode(concat(parts)),
  };
}

/** A worker double that runs the real worker entry with structured cloning and async delivery. */
function fakeWorker() {
  const toHost: ((event: { data: StreamWorkerRequest }) => void)[] = [];
  const toMain: ((event: Event) => void)[] = [];
  let terminated = false;
  const posted: string[] = [];
  startStreamWorker({
    postMessage(message, transfer) {
      const data = structuredClone(message, { transfer: transfer ?? [] });
      setTimeout(() => {
        if (!terminated) for (const listener of toMain) listener({ data } as unknown as Event);
      }, 0);
    },
    addEventListener: (_type, listener) => void toHost.push(listener),
  });
  const worker: StreamWorkerLike & { readonly posted: string[]; terminated(): boolean } = {
    posted,
    postMessage(message, transfer) {
      posted.push((message as { type: string }).type);
      const data = structuredClone(message, { transfer: transfer ?? [] });
      setTimeout(() => {
        if (!terminated)
          for (const listener of toHost) listener({ data: data as StreamWorkerRequest });
      }, 0);
    },
    addEventListener(type, listener) {
      if (type === 'message') toMain.push(listener);
    },
    terminate: () => void (terminated = true),
    terminated: () => terminated,
  };
  return worker;
}

const stream = (
  grid: ReturnType<typeof make>,
  options: Record<string, unknown>,
) =>
  grid.runExport({
    format: 'csv',
    stream: true,
    ...options,
  }) as Promise<StreamExportResult>;

describe('GRID-A20-F25 streaming export', () => {
  it('AC1: peak buffered rows stay within 2 x chunkSize whatever the row count', async () => {
    const peaks: number[] = [];
    for (const count of [2_000, 20_000]) {
      const result = await stream(make(count), {
        chunkSize: 100,
        output: 'callback',
        onChunk: () => undefined,
      });
      expect(result.rowCount).toBe(count);
      expect(result.stats.chunks).toBe(count / 100);
      expect(result.stats.peakBufferedRows).toBeLessThanOrEqual(200);
      expect(result.stats.peakChunkBytes).toBeLessThan(100 * 120);
      peaks.push(result.stats.peakBufferedRows);
    }
    expect(peaks[0]).toBe(peaks[1]);
  });

  it('AC1: a lazily generated million-row source is never materialised', async () => {
    let live = 0;
    let peakLive = 0;
    const source: ExportDataSource<Row> = {
      fetchRows: ({ startIndex, endIndex }) => {
        const rows = people(Math.min(endIndex, 30_000) - startIndex, startIndex);
        live += rows.length;
        peakLive = Math.max(peakLive, live);
        return { rows, totalCount: 30_000 };
      },
    };
    const grid = make(0);
    const result = await stream(grid, {
      format: 'jsonl',
      chunkSize: 500,
      dataSource: source,
      output: 'callback',
      onChunk: () => {
        live = Math.max(0, live - 500);
      },
    });
    expect(result.rowCount).toBe(30_000);
    expect(result.stats.peakBufferedRows).toBeLessThanOrEqual(1_000);
    expect(peakLive).toBeLessThanOrEqual(1_000);
  });

  it('AC2: a worker-based export yields before any slice of this pipeline reaches 50 ms', async () => {
    let clock = 0;
    const grid = make(300);
    const worker = fakeWorker();
    const yields = vi.fn(() => Promise.resolve());
    const result = await runStreamingExport<Row>(
      {
        grid: {
          getColumns: () => grid.getColumns(),
          getCellValue: (row, id) => {
            clock += 0.5; // a slow valueGetter: 3 ms per row
            return grid.getCellValue(row, id);
          },
        },
        getRows: () => grid.getVisibleRows(),
        createWorker: () => worker,
        now: () => clock,
        yieldToMain: yields,
      },
      {
        format: 'csv',
        useWorker: true,
        chunkSize: 1_000,
        timeSliceMs: 12,
        output: 'callback',
        onChunk: () => undefined,
      },
    );
    expect(result.stats.worker).toBe(true);
    expect(worker.posted).toContain('encode-rows');
    expect(yields.mock.calls.length).toBeGreaterThanOrEqual(70);
    expect(result.stats.longestSliceMs).toBeLessThanOrEqual(15);
    expect(result.stats.longestSliceMs).toBeLessThan(50);
    expect(worker.terminated()).toBe(true);
  });

  it.each([
    {},
    {
      delimiter: ';',
      quoteMode: 'all',
      lineEnding: '\n',
      includeBom: true,
      decimalSeparator: ',',
    },
    { quoteMode: 'nonNumeric', lineEnding: '\r\n' },
  ])('AC3: streamed CSV is identical to buffered CSV (%o)', async (csv) => {
    const grid = make(257);
    const buffered = await grid.runExport({ format: 'csv', output: 'string', csv } as never);
    for (const useWorker of [false, true]) {
      const sink = collect();
      await stream(grid, {
        csv,
        chunkSize: 10,
        output: 'callback',
        onChunk: sink.onChunk,
        useWorker,
        createWorker: () => fakeWorker(),
      });
      expect(sink.text()).toBe(buffered.text);
    }
  });

  it('AC3: streamed CSV matches with header groups, formatted values and no header', async () => {
    const grid = make(31);
    for (const extra of [
      { headerGroups: [{ label: 'Who', children: ['id', 'name'] }] },
      { valueMode: 'formatted', locale: 'de-DE' },
      { includeHeader: false, columns: ['name', 'id'] },
      { csv: { includeBom: true, lineEnding: '\n' } },
    ]) {
      const buffered = await grid.runExport({ format: 'csv', output: 'string', ...extra } as never);
      const streamed = await stream(grid, { ...extra, chunkSize: 4, output: 'string' });
      expect(streamed.text).toBe(buffered.text);
    }
  });

  it('AC3: streamed JSON Lines is identical to buffered JSON Lines', async () => {
    const grid = make(123);
    const buffered = await grid.runExport({ format: 'jsonl', output: 'string' } as never);
    const lines = buffered.text!.split('\n');
    expect(lines).toHaveLength(124);
    expect(lines.at(-1)).toBe('');
    expect(JSON.parse(lines[1]!)).toEqual({
      id: 1,
      name: 'row 1',
      amount: 1.5,
      when: '2024-01-02T08:00:00.000Z',
      tags: ['t1'],
      ok: false,
    });
    for (const useWorker of [false, true]) {
      const sink = collect();
      await stream(grid, {
        format: 'jsonl',
        chunkSize: 9,
        output: 'callback',
        onChunk: sink.onChunk,
        useWorker,
        createWorker: () => fakeWorker(),
      });
      expect(sink.text()).toBe(buffered.text);
    }
  });

  it('AC4: streamed XLSX writes inline strings and opens with the XLSX importer', async () => {
    const grid = make(40);
    const sink = collect();
    const result = await stream(grid, {
      format: 'xlsx',
      chunkSize: 7,
      output: 'callback',
      onChunk: sink.onChunk,
      useWorker: true,
      createWorker: () => fakeWorker(),
    });
    expect(result.rowCount).toBe(40);
    const bytes = sink.bytes();
    const zip = readZip(bytes);
    expect([...zip.keys()]).not.toContain('xl/sharedStrings.xml');
    const sheet = new TextDecoder().decode(zip.get('xl/worksheets/sheet1.xml')!.read());
    expect(sheet).toContain('t="inlineStr"');
    expect(sheet).toContain('state="frozen"');
    const table = parseXlsxImport(bytes);
    expect(table.headers).toEqual(['id', 'Name', 'amount', 'when', 'tags', 'ok']);
    expect(table.rows).toHaveLength(40);
    expect(table.rows[1]?.slice(0, 3)).toEqual([1, 'row 1', 1.5]);
    expect(table.rows[1]?.[3]).toEqual(new Date(Date.UTC(2024, 0, 2, 8)));
    expect(table.rows[1]?.[5]).toBe(false);
    // Same cells as the buffered workbook: formula-like text stays an inline string.
    const buffered = await grid.runExport({ format: 'xlsx', output: 'blob' });
    const reference = parseXlsxImport(new Uint8Array(await buffered.blob!.arrayBuffer()));
    expect(table.rows).toEqual(reference.rows);
    expect(sheet).not.toMatch(/<f>/u);
  });

  it('AC4: XLSX streaming stops at the 1,048,576-row sheet limit', async () => {
    const grid = createGrid<{ v: number }>({
      rows: [],
      batching: 'sync',
      columns: [{ id: 'v', field: 'v' }],
    });
    const row = { v: 1 };
    let fetches = 0;
    const source: ExportDataSource<{ v: number }> = {
      fetchRows: ({ startIndex, endIndex }) => {
        fetches++;
        return {
          rows: Array.from({ length: endIndex - startIndex }, () => row),
          totalCount: 2_000_000,
        };
      },
    };
    const result = (await grid.runExport({
      format: 'xlsx',
      stream: true,
      chunkSize: 100_000,
      dataSource: source,
      output: 'callback',
      onChunk: () => undefined,
    } as never)) as StreamExportResult;
    expect(result.rowCount).toBe(1_048_575);
    expect(result.truncated).toBe(true);
    expect(result.warnings).toContainEqual({ code: 'xlsx-row-limit' });
    expect(fetches).toBe(11);
  }, 60_000);

  it('AC5: cancelling stops data source requests and releases the sink, worker and snapshot', async () => {
    const controller = new AbortController();
    const requests: ExportFetchRequest[] = [];
    const closeSnapshot = vi.fn();
    const source: ExportDataSource<Row> = {
      openSnapshot: () => 'snap-1',
      closeSnapshot,
      fetchRows: async (request) => {
        requests.push(request);
        if (request.startIndex >= 200) controller.abort();
        await Promise.resolve();
        return { rows: people(100, request.startIndex), totalCount: 100_000 };
      },
    };
    const writer = { write: vi.fn(), close: vi.fn(), abort: vi.fn() };
    const worker = fakeWorker();
    const grid = make(0);
    const errors: unknown[] = [];
    grid.on('exportError', (event) => errors.push(event));
    await expect(
      stream(grid, {
        chunkSize: 100,
        dataSource: source,
        signal: controller.signal,
        fileHandle: { createWritable: () => Promise.resolve(writer) },
        useWorker: true,
        createWorker: () => worker,
      }),
    ).rejects.toMatchObject({ name: 'AbortError' });
    expect(requests.length).toBeLessThanOrEqual(4);
    expect(requests.every(({ snapshot }) => snapshot === 'snap-1')).toBe(true);
    expect(requests.at(-1)!.signal.aborted).toBe(true);
    expect(writer.abort).toHaveBeenCalledOnce();
    expect(writer.close).not.toHaveBeenCalled();
    expect(worker.terminated()).toBe(true);
    expect(closeSnapshot).toHaveBeenCalledWith('snap-1');
    expect(errors).toContainEqual(expect.objectContaining({ reason: 'aborted' }));
  });

  it('retries a failed page per policy, then succeeds', async () => {
    let failures = 0;
    const source: ExportDataSource<Row> = {
      fetchRows: ({ startIndex, attempt }) => {
        if (startIndex === 100 && failures < 2) {
          failures++;
          expect(attempt).toBe(failures - 1);
          throw new Error('network');
        }
        return { rows: people(Math.max(0, Math.min(100, 300 - startIndex)), startIndex), totalCount: 300 };
      },
    };
    const result = await stream(make(0), {
      chunkSize: 100,
      dataSource: source,
      retry: { retries: 2, delayMs: 0 },
      output: 'string',
    });
    expect(result.rowCount).toBe(300);
    expect(result.stats.retries).toBe(2);
    expect(result.warnings).toContainEqual({ code: 'stream-retry' });
  });

  it('fails after the last retry, or keeps a valid partial file with partialOnError', async () => {
    const source: ExportDataSource<Row> = {
      fetchRows: ({ startIndex }) => {
        if (startIndex >= 100) throw new Error('offline');
        return { rows: people(100), totalCount: 1_000 };
      },
    };
    const grid = make(0);
    const failure = await stream(grid, {
      chunkSize: 100,
      dataSource: source,
      retry: { retries: 1, delayMs: 0 },
      output: 'string',
    }).catch((error: unknown) => error);
    expect(failure).toBeInstanceOf(StreamExportError);
    expect((failure as StreamExportError).rowsWritten).toBe(100);
    expect((failure as Error).cause).toEqual(new Error('offline'));

    const partial = await stream(grid, {
      chunkSize: 100,
      dataSource: source,
      retry: { retries: 1, delayMs: 0 },
      partialOnError: true,
      output: 'string',
    });
    expect(partial.partial).toBe(true);
    expect(partial.rowCount).toBe(100);
    expect(partial.warnings).toContainEqual({ code: 'partial-result' });
    expect(parseCsv(partial.text!).rows).toHaveLength(100);
  });

  it('documents consistency: cursor paging, offset warning and local snapshots', async () => {
    const cursors: unknown[] = [];
    const cursorSource: ExportDataSource<Row> = {
      fetchRows: ({ cursor, startIndex }) => {
        cursors.push(cursor);
        return {
          rows: people(50, startIndex),
          nextCursor: `after-${startIndex + 49}`,
          isLastBlock: startIndex >= 100,
        };
      },
    };
    const grid = make(0);
    const viaCursor = await stream(grid, { chunkSize: 50, dataSource: cursorSource, output: 'string' });
    expect(viaCursor.stats.consistency).toBe('cursor');
    expect(cursors).toEqual([undefined, 'after-49', 'after-99']);
    expect(viaCursor.warnings).not.toContainEqual({ code: 'stream-offset-paging' });

    const offsetSource: ExportDataSource<Row> = {
      fetchRows: ({ startIndex }) => ({ rows: people(10, startIndex), totalCount: 20 }),
    };
    const viaOffset = await stream(grid, { chunkSize: 10, dataSource: offsetSource, output: 'string' });
    expect(viaOffset.stats.consistency).toBe('offset');
    expect(viaOffset.warnings).toContainEqual({ code: 'stream-offset-paging' });

    const local = make(30);
    let changed = false;
    local.on('exportProgress', () => {
      if (changed) return;
      changed = true;
      local.setRows(people(3));
    });
    const snapshot = await stream(local, { chunkSize: 5, output: 'string' });
    expect(local.getRowCount()).toBe(3);
    expect(snapshot.stats.consistency).toBe('snapshot');
    expect(snapshot.rowCount).toBe(30);
  });

  it('pulls pages from the grid remote source', async () => {
    const windows: [number, number][] = [];
    const grid = createGrid<Row>({
      rows: [],
      rowModel: 'remote',
      getRowId: ({ id }) => String(id),
      batching: 'sync',
      columns,
      remoteSource: {
        fetchWindow: ({ startIndex, endIndex }) => {
          windows.push([startIndex, endIndex]);
          return {
            rows: people(Math.min(endIndex, 25) - startIndex, startIndex),
            totalCount: 25,
          };
        },
      },
    });
    windows.length = 0;
    const result = await stream(grid, { chunkSize: 10, output: 'string' });
    expect(result.rowCount).toBe(25);
    expect(windows).toEqual([
      [0, 10],
      [10, 20],
      [20, 30],
    ]);
  });

  it('falls back to chunked Blob assembly with a memory warning when no file stream exists', async () => {
    const grid = make(20);
    const buffered = await grid.runExport({ format: 'csv', output: 'string' });
    const blob = await stream(grid, { chunkSize: 3, output: 'blob' });
    expect(await blob.blob!.text()).toBe(buffered.text);
    expect(blob.warnings).toContainEqual({ code: 'stream-blob-assembly' });

    const noStreams = await stream(grid, {
      chunkSize: 3,
      output: 'blob',
      fileHandle: {},
    });
    expect(noStreams.warnings).toContainEqual({ code: 'file-stream-unavailable' });
    expect(noStreams.warnings).toContainEqual({ code: 'stream-blob-assembly' });
  });

  it('writes to a file handle and a WritableStream', async () => {
    const grid = make(12);
    const buffered = await grid.runExport({ format: 'csv', output: 'string' });
    const written: Uint8Array[] = [];
    const writer = {
      write: vi.fn((data: Uint8Array) => void written.push(data.slice())),
      close: vi.fn(),
    };
    const file = await stream(grid, {
      chunkSize: 5,
      fileHandle: { createWritable: () => writer },
    });
    expect(writer.close).toHaveBeenCalledOnce();
    expect(new TextDecoder().decode(concat(written))).toBe(buffered.text);
    expect(file.blob).toBeUndefined();

    const chunks: Uint8Array[] = [];
    const writable = new WritableStream<Uint8Array>({
      write: (chunk) => void chunks.push(chunk.slice()),
    });
    await stream(grid, { chunkSize: 5, writable });
    expect(new TextDecoder().decode(concat(chunks))).toBe(buffered.text);
  });

  it('emits progress with an ETA, and warns when a worker is requested but not configured', async () => {
    const grid = make(40);
    const progress: { processedRows: number; etaMs?: number; percent: number }[] = [];
    grid.on('exportProgress', (event) => progress.push(event));
    const result = await stream(grid, { chunkSize: 10, useWorker: true, output: 'string' });
    expect(result.warnings).toContainEqual({ code: 'worker-unavailable' });
    expect(result.stats.worker).toBe(false);
    expect(progress.map(({ processedRows }) => processedRows)).toEqual([10, 20, 30, 40]);
    expect(progress.at(-1)).toMatchObject({ percent: 100, etaMs: 0 });
    expect(progress[0]?.etaMs).toBeTypeOf('number');
  });

  it('rejects unsupported formats and the string output for xlsx', async () => {
    const grid = make(2);
    await expect(stream(grid, { format: 'pdf' })).rejects.toThrow(/supports csv, jsonl, xlsx/);
    await expect(stream(grid, { format: 'xlsx', output: 'string' })).rejects.toThrow(TypeError);
  });
});

describe('GRID-A20-F25 stream decoders and worker protocol', () => {
  const csv = 'id;name;note\r\n1;"a;b";"say ""hi"""\r\n2;x;"multi\r\nline"\n3;"";\r\n4;z;end';

  it('decodes CSV identically to parseCsv at every chunk boundary', () => {
    const expected = parseCsv(csv, { hasHeader: false });
    const bytes = new TextEncoder().encode(csv);
    for (let split = 1; split < bytes.length; split++) {
      const decoder = createStreamDecoder({ format: 'csv' });
      const records = [
        ...decoder.push(bytes.slice(0, split)),
        ...decoder.push(bytes.slice(split)),
        ...decoder.end(),
      ];
      expect(decoder.delimiter).toBe(';');
      expect(records.map((record) => ('values' in record ? record.values : []))).toEqual(
        expected.rows,
      );
      expect(records.map(({ line }) => line)).toEqual(expected.sourceLines);
    }
  });

  it('decodes JSON Lines, reports bad lines and drops dangerous keys', () => {
    const decoder = createStreamDecoder({ format: 'jsonl' });
    const text = '{"a":1,"b":{"c":2}}\n\n[1]\n{bad\r\n{"__proto__":{"x":1},"a":"ok"}';
    const records = [...decoder.push(new TextEncoder().encode(text)), ...decoder.end()];
    expect(records).toEqual([
      { line: 1, object: { a: 1, b: '{"c":2}' } },
      { line: 3, error: 'Expected a JSON object.' },
      { line: 4, error: expect.stringContaining('Invalid JSON') as string },
      { line: 5, object: { a: 'ok' } },
    ]);
  });

  it('answers every request once and releases jobs', () => {
    const jobs: Parameters<typeof handleStreamRequest>[0] = new Map();
    const begin = handleStreamRequest(jobs, {
      type: 'encode-begin',
      job: 1,
      spec: { format: 'csv' },
    });
    expect(begin).toMatchObject({ type: 'bytes', seq: 0 });
    expect(
      handleStreamRequest(jobs, { type: 'encode-rows', job: 1, seq: 1, rows: [['a', 1]] }),
    ).toMatchObject({ type: 'bytes', seq: 1 });
    handleStreamRequest(jobs, { type: 'release', job: 1 });
    expect(jobs.size).toBe(0);
    expect(
      handleStreamRequest(jobs, { type: 'encode-rows', job: 1, seq: 2, rows: [] }),
    ).toMatchObject({ type: 'error', message: 'Unknown encode job 1.' });
  });
});

describe('GRID-A20-F25 streaming import', () => {
  const importColumns = [
    { id: 'id', field: 'id', importType: 'number' as const, unique: true },
    { id: 'name', field: 'name' },
    { id: 'amount', field: 'amount', importType: 'number' as const },
  ];
  const csvFile = (count: number) =>
    [
      'id,name,amount',
      ...Array.from({ length: count }, (_, i) => `${i},n${i},${i % 6 === 5 ? 'x' : i}`),
    ].join('\r\n');
  const target = () =>
    createGrid<{ id: number; name: string; amount: number }>({
      rows: [],
      getRowId: ({ id }) => String(id),
      batching: 'sync',
      columns: [
        { id: 'id', field: 'id' },
        { id: 'name', field: 'name' },
        { id: 'amount', field: 'amount' },
      ],
    });

  it('AC6: commits in batches and aggregates the validation report', async () => {
    const grid = target();
    const committed: unknown[] = [];
    const progress: { batch: number; committedRows: number }[] = [];
    grid.on('importCommitted', (event) => committed.push(event));
    grid.on('importProgress', (event) => progress.push(event));
    const result = await grid.importStream(new Blob([csvFile(25)]), {
      batchSize: 10,
      columns: importColumns,
    });
    expect(result.batches).toBe(3);
    expect(committed).toHaveLength(3);
    expect(progress.map(({ committedRows }) => committedRows)).toEqual([9, 17, 21]);
    expect(result.committedRows).toBe(21);
    expect(grid.getRowCount()).toBe(21);
    expect(result.report).toMatchObject({
      validCount: 21,
      invalidCount: 4,
      skippedCount: 4,
      errorCount: 4,
      truncatedErrors: false,
      byColumn: { amount: 4 },
      byMessage: { 'Expected number.': 4 },
    });
    expect(result.report.errors.map(({ line }) => line)).toEqual([7, 13, 19, 25]);
    expect(result.peakBatchRows).toBe(10);
  });

  it('AC6: uniqueness and error caps hold across batches; reject commits nothing', async () => {
    const duplicate = `${csvFile(12)}\r\n3,again,3`;
    const grid = target();
    const capped = await grid.importStream(duplicate, {
      batchSize: 5,
      columns: importColumns,
      maxReportedErrors: 2,
    });
    expect(capped.report.byMessage).toEqual({ 'Expected number.': 2, 'Value must be unique.': 1 });
    expect(capped.report.errors).toHaveLength(2);
    expect(capped.report.errorCount).toBe(3);
    expect(capped.report.truncatedErrors).toBe(true);
    expect(capped.committedRows).toBe(10);

    const lenient = target();
    const kept = await lenient.importStream(csvFile(12), {
      batchSize: 5,
      columns: importColumns,
      onInvalid: 'importWithErrors',
    });
    expect(kept.report.invalidCount).toBe(2);
    expect(kept.committedRows).toBe(12);

    const strict = target();
    const rejected = await strict.importStream(new Blob([csvFile(12)]), {
      batchSize: 5,
      columns: importColumns,
      onInvalid: 'reject',
    });
    expect(rejected.committedRows).toBe(0);
    expect(strict.getRowCount()).toBe(0);
    expect(rejected.report.skippedCount).toBe(12);

    const clean = target();
    const accepted = await clean.importStream(new Blob([csvFile(5)]), {
      columns: importColumns,
      onInvalid: 'reject',
    });
    expect(accepted.committedRows).toBe(5);
    await expect(
      clean.importStream(new Blob([csvFile(2)]).stream(), { onInvalid: 'reject' }),
    ).rejects.toThrow(TypeError);
  });

  it('imports JSON Lines through the worker, ignoring extra fields and reporting bad lines', async () => {
    const grid = target();
    const text = [
      '{"id":1,"name":"a","amount":2,"extra":true}',
      'not json',
      '{"id":2,"name":"b","amount":3}',
    ].join('\n');
    const worker = fakeWorker();
    const file = new File([text], 'log.ndjson', { type: 'application/x-ndjson' });
    const result = await streamImport(
      file,
      {
        columns: importColumns,
        createWorker: () => worker,
        commit: (rows) => {
          grid.commitImport(rows as never, { mode: 'append' });
        },
      },
      { useWorker: true },
    );
    expect(result.worker).toBe(true);
    expect(worker.posted).toContain('decode-bytes');
    expect(result.committedRows).toBe(2);
    expect(result.report.errors).toEqual([
      { line: 2, column: '', message: expect.stringContaining('Invalid JSON') as string },
    ]);
    expect(grid.getVisibleRows().map(({ name }) => name)).toEqual(['a', 'b']);
  });

  it('replace applies to the first batch only and abort stops reading', async () => {
    const grid = target();
    await grid.importStream(csvFile(4), { columns: importColumns });
    await grid.importStream(csvFile(12).replaceAll(',x', ',0'), {
      columns: importColumns,
      batchSize: 5,
      mode: 'replace',
      keyField: 'id',
    });
    expect(grid.getRowCount()).toBe(12);

    const controller = new AbortController();
    const reading = target().importStream(csvFile(30), {
      columns: importColumns,
      batchSize: 5,
      signal: controller.signal,
      onProgress: () => controller.abort(),
    });
    await expect(reading).rejects.toMatchObject({ name: 'AbortError' });
  });
});
