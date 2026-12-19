import { detectFormat, formatFromHint } from './viewer-format.js';
import {
  WarDocumentViewerError,
  type WarDocumentViewerDecoder,
  type WarDocumentViewerDetection,
  type WarDocumentViewerDetectionSignal,
  type WarDocumentViewerDiagnosticEntry,
  type WarDocumentViewerDocumentHandle,
  type WarDocumentViewerInfo,
  type WarDocumentViewerPolicy,
} from './viewer-types.js';

/** The outcome of format detection. */
export class WarDocumentViewerDiagnostics {
  entries: WarDocumentViewerDiagnosticEntry[] = [];
  #mark = 0;
  constructor(
    readonly enabled: boolean,
    readonly redact: boolean,
    private readonly clock: () => number = () => Date.now(),
  ) {
    this.#mark = clock();
  }
  add(phase: string, detail: string): void {
    if (!this.enabled) return;
    const now = this.clock();
    this.entries.push({
      phase,
      detail: this.redact
        ? detail.replace(/[^\s:|,/()]{8,}/g, '[redacted]')
        : detail,
      ms: now - this.#mark,
    });
    this.#mark = now;
  }
  summarize(bytes: Uint8Array): string {
    const head = [...bytes.subarray(0, 8)]
      .map((b) => b.toString(16).padStart(2, '0'))
      .join(' ');
    return this.redact
      ? `${bytes.byteLength} bytes`
      : `${bytes.byteLength} bytes, starts ${head}`;
  }
}

/** One check of the decoder conformance kit. */
export interface WarDocumentViewerConformanceResult {
  name: string;
  passed: boolean;
  message: string;
  spec: string;
}

/** Runs the conformance checks against a decoder and sample files. */
/** Opens a decoder fixture using either open() or legacy decode(). */
async function openConformanceFixture(decoder: WarDocumentViewerDecoder, bytes: Uint8Array, signal?: AbortSignal): Promise<WarDocumentViewerDocumentHandle> {
  const input = { bytes, info: { format: decoder.formats[0] ?? 'unknown', mimeType: '', fileName: 'fixture', fileSize: bytes.byteLength, pageCount: 0, loadMode: 'memory' as const, encrypted: false } };
  if (decoder.open) return decoder.open(input, signal ? { signal } : {});
  const decoded = await decoder.decode!(input, {});
  return { pageCount: decoded.pageCount, getPage: () => Promise.resolve({ render: (host) => decoded.render(host) }), dispose: () => decoded.dispose?.() };
}

/** Executes one conformance assertion and records its result. */
async function runConformanceCheck(results: WarDocumentViewerConformanceResult[], name: string, spec: string, run: () => Promise<string | null> | string | null): Promise<void> {
  try {
    const problem = await run();
    results.push({ name, passed: problem === null, message: problem ?? 'ok', spec });
  } catch (error) {
    results.push({ name, passed: false, message: error instanceof Error ? error.message : String(error), spec });
  }
}

/** Runs valid-file open and render conformance checks against a decoder. */
async function runBasicConformanceChecks(results: WarDocumentViewerConformanceResult[], decoder: WarDocumentViewerDecoder, fixtures: { valid: Uint8Array; corrupt: Uint8Array }): Promise<void> {
  await runConformanceCheck(results, 
    'declares a name and at least one format',
    'decoder-interface#definition',
    () =>
      decoder.name && decoder.formats.length
        ? null
        : 'name and formats are required',
  );
  await runConformanceCheck(results, 
    'opens a valid file with at least one page',
    'decoder-interface#open',
    async () => {
      const handle = await openConformanceFixture(decoder, fixtures.valid);
      const ok = handle.pageCount >= 1;
      handle.dispose();
      return ok ? null : 'pageCount must be 1 or more';
    },
  );
  await runConformanceCheck(results, 
    'renders page one into a host',
    'decoder-interface#render',
    async () => {
      const handle = await openConformanceFixture(decoder, fixtures.valid);
      const host = document.createElement('div');
      const page = await handle.getPage(0);
      await page.render?.(host);
      handle.dispose();
      return host.childNodes.length > 0
        ? null
        : 'render() must add content to the host';
    },
  );
}

/** Runs error, double-dispose, and abort-signal conformance checks against a decoder. */
async function runResilienceConformanceChecks(results: WarDocumentViewerConformanceResult[], decoder: WarDocumentViewerDecoder, fixtures: { valid: Uint8Array; corrupt: Uint8Array }): Promise<void> {
  await runConformanceCheck(results, 
    'rejects a corrupt file with an error',
    'decoder-interface#errors',
    async () => {
      try {
        const handle = await openConformanceFixture(decoder, fixtures.corrupt);
        handle.dispose();
        return 'a corrupt file must throw';
      } catch {
        return null;
      }
    },
  );
  await runConformanceCheck(results, 
    'can be disposed twice',
    'decoder-interface#dispose',
    async () => {
      const handle = await openConformanceFixture(decoder, fixtures.valid);
      handle.dispose();
      handle.dispose();
      return null;
    },
  );
  await runConformanceCheck(results, 
    'honours an aborted signal',
    'decoder-interface#cancellation',
    async () => {
      const controller = new AbortController();
      controller.abort();
      try {
        const handle = await openConformanceFixture(decoder, fixtures.valid, controller.signal);
        handle.dispose();
        return decoder.open
          ? 'open() must reject when the signal is aborted'
          : null;
      } catch {
        return null;
      }
    },
  );
}

/** Runs the conformance checks against a decoder and sample files. */
export async function runDecoderConformance(decoder: WarDocumentViewerDecoder, fixtures: { valid: Uint8Array; corrupt: Uint8Array }): Promise<WarDocumentViewerConformanceResult[]> {
  const results: WarDocumentViewerConformanceResult[] = [];
  await runBasicConformanceChecks(results, decoder, fixtures);
  await runResilienceConformanceChecks(results, decoder, fixtures);
  return results;
}
