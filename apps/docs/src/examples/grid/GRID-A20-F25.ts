import {
  downloadBlob,
  streamImport,
  supportsFileStreams,
  type ExportDataSource,
  type FileHandleLike,
  type StreamExportResult,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import {
  createPeople,
  createPeopleGrid,
  mountGridDemo,
  type Person,
} from './_demo/index.js';

const source = `const grid = createGrid({
  rows, columns,
  // A module worker that calls startStreamWorker(self).
  createExportWorker: () =>
    new Worker(new URL('./stream-export.worker.ts', import.meta.url), { type: 'module' }),
});

grid.on('exportProgress', ({ percent, etaMs }) => updateProgressBar(percent, etaMs));
const controller = new AbortController();
const result = await grid.runExport({
  format: 'csv',            // 'csv' | 'jsonl' | 'xlsx'
  stream: true,
  chunkSize: 1000,
  useWorker: true,
  dataSource: {             // server paging: same shape as remoteSource.fetchWindow
    fetchRows: ({ startIndex, endIndex, signal }) =>
      fetch(\`/api/audit?from=\${startIndex}&to=\${endIndex}\`, { signal }).then((r) => r.json()),
  },
  fileHandle: await showSaveFilePicker({ suggestedName: 'audit.csv' }), // optional
  retry: { retries: 2, delayMs: 500 },
  signal: controller.signal,
});

// Large imports are read, decoded and validated in batches:
const report = await grid.importStream(file, { batchSize: 5000, useWorker: true });`;

const createWorker = () =>
  new Worker(new URL('../../lib/stream-export.worker.ts', import.meta.url), {
    type: 'module',
  });

const number = new Intl.NumberFormat('en-US');
const megabytes = (bytes: number) => `${(bytes / 1_048_576).toFixed(1)} MB`;
const seconds = (ms: number) => `${(ms / 1000).toFixed(1)} s`;

/** A mocked audit-log server: pages are generated on request, with a little latency. */
function mockServer(
  total: number,
  onFetch: () => void,
): ExportDataSource<Person> {
  return {
    openSnapshot: () => `snapshot-${total}`,
    async fetchRows({ startIndex, endIndex, signal }) {
      onFetch();
      await new Promise<void>((resolve, reject) => {
        const timer = setTimeout(resolve, 2);
        signal.addEventListener(
          'abort',
          () => {
            clearTimeout(timer);
            reject(new DOMException('Request aborted.', 'AbortError'));
          },
          { once: true },
        );
      });
      const count = Math.max(0, Math.min(endIndex, total) - startIndex);
      return {
        rows: createPeople(count, 7 + startIndex).map((person, index) => ({
          ...person,
          id: startIndex + index,
        })),
        totalCount: total,
      };
    },
  };
}

/** A synthetic CSV produced on demand, so even 200 MB never exists in memory at once. */
function syntheticCsv(bytes: number): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  let produced = 0;
  let id = 0;
  return new ReadableStream<Uint8Array>({
    pull(controller) {
      let text = id === 0 ? 'id,name,age,company,email,balance\n' : '';
      while (text.length < 65_536) {
        const age = id % 997 === 996 ? 'n/a' : String(18 + (id % 60));
        text += `${id},Person ${id},${age},Company ${id % 50},p${id}@example.com,${((id * 7.31) % 10_000).toFixed(2)}\n`;
        id++;
      }
      const chunk = encoder.encode(text);
      produced += chunk.length;
      controller.enqueue(chunk);
      if (produced >= bytes) controller.close();
    },
  });
}

function heapReadout(): string {
  const memory = (performance as { memory?: { usedJSHeapSize: number } })
    .memory;
  return memory ? megabytes(memory.usedJSHeapSize) : 'not reported by this browser';
}

export default {
  featureId: 'GRID-A20-F25',
  title: 'Streaming export and import for large datasets',
  description:
    'Exports pull pages from a (mocked) server reporting 2,000,000 rows and write them chunk by chunk, optionally encoded in a Web Worker and saved straight to a file. Large CSV imports are read, validated and committed in batches.',
  expectedBehavior:
    'The progress bar advances per chunk with an ETA while the grid stays scrollable. Buffered rows stay at most two chunks whatever the row count. Cancel stops server requests within one chunk. The 200 MB import validates every row and keeps the first 100,000 in the grid.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'stream',
      type: 'boolean',
      description: 'runExport option: write the file chunk by chunk.',
    },
    {
      kind: 'Option',
      name: 'chunkSize',
      type: 'number',
      description: 'Rows per server page and per encoded chunk (default 1000).',
    },
    {
      kind: 'Option',
      name: 'useWorker',
      type: 'boolean',
      description:
        'Encode chunks in the worker made by createExportWorker (grid option) or createWorker.',
    },
    {
      kind: 'Option',
      name: 'fileHandle',
      type: 'FileHandleLike',
      description:
        'Writes to a file from showSaveFilePicker(); without one, chunks are assembled into a Blob (warning stream-blob-assembly).',
    },
    {
      kind: 'Option',
      name: 'dataSource',
      type: 'ExportDataSource',
      description:
        'fetchRows(request) pages rows for export; openSnapshot and closeSnapshot give consistent reads.',
    },
    {
      kind: 'Option',
      name: 'retry',
      type: 'StreamRetryPolicy',
      description:
        'Retries a failed page; with partialOnError the file keeps the rows written so far.',
    },
    {
      kind: 'Event',
      name: 'exportProgress',
      type: 'GridExportProgressEvent',
      description: 'Emitted after every chunk.',
    },
    {
      kind: 'Method',
      name: 'importStream',
      type: 'Promise<StreamImportResult>',
      description:
        'Batch-wise CSV or JSON Lines import; options.stream, batchSize, useWorker, onInvalid. Emits importProgress.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target) {
    const doc = target.ownerDocument;
    const grid = createPeopleGrid(500, { createExportWorker: createWorker });
    const demo = mountGridDemo(target, { grid });

    const state = {
      format: 'csv' as 'csv' | 'jsonl' | 'xlsx',
      chunkSize: 1000,
      total: 2_000_000,
      useWorker: false,
      toFile: false,
      importBytes: 2 * 1_048_576,
    };
    let running: AbortController | undefined;
    let lastBlob: { blob: Blob; fileName: string } | undefined;
    let requests = 0;

    demo.select(
      'Format',
      [
        ['csv', 'CSV'],
        ['jsonl', 'JSON Lines'],
        ['xlsx', 'Excel (XLSX)'],
      ],
      (value) => (state.format = value as typeof state.format),
      'csv',
    );
    demo.select(
      'Chunk size',
      [
        ['500', '500 rows'],
        ['1000', '1,000 rows'],
        ['5000', '5,000 rows'],
        ['20000', '20,000 rows'],
      ],
      (value) => (state.chunkSize = Number(value)),
      '1000',
    );
    demo.select(
      'Server rows',
      [
        ['20000', '20,000'],
        ['200000', '200,000'],
        ['2000000', '2,000,000'],
      ],
      (value) => (state.total = Number(value)),
      '2000000',
    );
    demo.toggle('Use worker', false, (on) => (state.useWorker = on));
    const fileToggle = demo.toggle(
      supportsFileStreams()
        ? 'Save directly to file'
        : 'Save directly to file (not supported in this browser)',
      false,
      (on) => (state.toFile = on),
    );
    fileToggle.disabled = !supportsFileStreams();

    const serverStat = demo.stat('Server rows', '2,000,000');
    const requestStat = demo.stat('Server requests', '0');
    const heapStat = demo.stat('Heap', heapReadout());

    const box = demo.box('Export');
    const bar = doc.createElement('progress');
    bar.max = 100;
    bar.value = 0;
    bar.setAttribute('aria-label', 'Export progress');
    bar.setAttribute('aria-valuetext', 'Not started');
    box.append(bar);
    const status = demo.output('Export status', 'Ready', 'Export');
    const stats = demo.output('Memory', 'Peak buffered rows: none yet', 'Export');

    grid.on('exportProgress', (event) => {
      if (!event.streaming) return;
      bar.value = event.percent;
      const eta =
        event.etaMs === undefined ? '' : `, about ${seconds(event.etaMs)} left`;
      bar.setAttribute(
        'aria-valuetext',
        `${event.percent}%: ${number.format(event.processedRows)} of ${number.format(event.totalRows)} rows${eta}`,
      );
      heapStat.set(heapReadout());
    });

    const exportButton = demo.button('Export from server', () => void runExport());
    const cancelButton = demo.button('Cancel export', () => running?.abort());
    cancelButton.disabled = true;
    const saveButton = demo.button('Save last export', () => {
      if (lastBlob) downloadBlob(lastBlob.blob, lastBlob.fileName);
    });
    saveButton.disabled = true;

    async function runExport() {
      if (running) return;
      let fileHandle: FileHandleLike | undefined;
      if (state.toFile && supportsFileStreams()) {
        try {
          fileHandle = await (
            globalThis as unknown as {
              showSaveFilePicker(options: {
                suggestedName: string;
              }): Promise<FileHandleLike>;
            }
          ).showSaveFilePicker({ suggestedName: `audit-log.${state.format}` });
        } catch {
          status.textContent = 'Export not started: no file was chosen.';
          return;
        }
      }
      const controller = new AbortController();
      running = controller;
      requests = 0;
      requestStat.set('0');
      serverStat.set(number.format(state.total));
      exportButton.disabled = true;
      cancelButton.disabled = false;
      bar.value = 0;
      bar.setAttribute('aria-valuetext', 'Starting');
      status.textContent = `Exporting ${number.format(state.total)} rows as ${state.format.toUpperCase()}…`;
      try {
        const result = (await grid.runExport({
          format: state.format,
          stream: true,
          chunkSize: state.chunkSize,
          useWorker: state.useWorker,
          dataSource: mockServer(state.total, () => {
            requests++;
            requestStat.set(number.format(requests));
          }),
          fileName: 'audit-log',
          output: 'blob',
          retry: { retries: 2, delayMs: 200 },
          signal: controller.signal,
          ...(fileHandle && { fileHandle }),
        } as never)) as StreamExportResult;
        if (result.blob) {
          lastBlob = { blob: result.blob, fileName: result.fileName };
          saveButton.disabled = false;
        }
        const where = result.stats.worker ? 'in a worker' : 'in this thread';
        status.textContent = `Exported ${number.format(result.rowCount)} rows as ${state.format.toUpperCase()} (${megabytes(result.stats.bytesWritten)}) ${where}. ${result.blob ? 'Use "Save last export" to download it.' : 'Saved to the chosen file.'}`;
        stats.textContent = `Peak buffered rows: ${number.format(result.stats.peakBufferedRows)} (chunk size ${number.format(result.stats.chunkSize)}); ${number.format(result.stats.chunks)} chunks; longest pipeline slice ${result.stats.longestSliceMs} ms.`;
      } catch (error) {
        status.textContent =
          error instanceof DOMException && error.name === 'AbortError'
            ? `Export cancelled after ${number.format(requests)} server requests.`
            : `Export failed: ${error instanceof Error ? error.message : String(error)}`;
        bar.setAttribute('aria-valuetext', 'Stopped');
      } finally {
        running = undefined;
        exportButton.disabled = false;
        cancelButton.disabled = true;
        heapStat.set(heapReadout());
      }
    }

    // Import: a synthetic CSV streamed through the same decoder.
    const importBox = demo.box('Import');
    const importBar = doc.createElement('progress');
    importBar.max = 100;
    importBar.value = 0;
    importBar.setAttribute('aria-label', 'Import progress');
    importBar.setAttribute('aria-valuetext', 'Not started');
    importBox.append(importBar);
    const importStatus = demo.output('Import status', 'Ready', 'Import');
    demo.select(
      'Synthetic CSV',
      [
        [String(2 * 1_048_576), '2 MB'],
        [String(20 * 1_048_576), '20 MB'],
        [String(200 * 1_048_576), '200 MB'],
      ],
      (value) => (state.importBytes = Number(value)),
      String(2 * 1_048_576),
    );
    const keepLimit = 100_000;
    const importButton = demo.button('Import synthetic CSV', () => {
      importButton.disabled = true;
      importStatus.textContent = 'Importing…';
      let kept = 0;
      void streamImport(
        syntheticCsv(state.importBytes),
        {
          columns: [
            { id: 'id', field: 'id', importType: 'number' },
            { id: 'name', field: 'name' },
            { id: 'age', field: 'age', importType: 'number', min: 0, max: 130 },
            { id: 'company', field: 'company' },
            { id: 'email', field: 'email' },
            { id: 'balance', field: 'balance', importType: 'number' },
          ],
          createWorker,
          commit: (rows, info) => {
            const room = Math.max(0, keepLimit - kept);
            if (!room) return;
            const batch = rows.slice(0, room) as unknown as Person[];
            grid.commitImport(batch, { mode: info.first ? 'replace' : 'append' });
            kept += batch.length;
          },
        },
        {
          batchSize: 10_000,
          useWorker: state.useWorker,
          totalBytes: state.importBytes,
          onProgress: (progress) => {
            const percent = progress.percent ?? 0;
            importBar.value = percent;
            importBar.setAttribute(
              'aria-valuetext',
              `${percent}%: ${number.format(progress.processedRows)} rows read${progress.etaMs === undefined ? '' : `, about ${seconds(progress.etaMs)} left`}`,
            );
          },
        },
      ).then(
        (result) => {
          importBar.value = 100;
          importStatus.textContent = `Imported ${number.format(result.report.validCount + result.report.invalidCount)} rows in ${result.batches} batches (${seconds(result.durationMs)}): ${number.format(result.report.invalidCount)} invalid rows skipped (${Object.entries(result.report.byMessage).map(([message, count]) => `${message} ${number.format(count)}`).join(', ') || 'none'}); ${number.format(kept)} rows kept in the grid.`;
        },
        (error: unknown) => {
          importStatus.textContent = `Import failed: ${error instanceof Error ? error.message : String(error)}`;
        },
      ).finally(() => {
        importButton.disabled = false;
        heapStat.set(heapReadout());
      });
    });

    return () => {
      running?.abort();
      demo.destroy();
      grid.dispose();
    };
  },
} satisfies Example;
