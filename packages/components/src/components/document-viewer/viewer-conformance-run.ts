/** The decoder conformance kit, loaded by `runConformance`. */
import type { WarDocumentViewerConformanceResult } from './viewer-conformance.js';
import type { WarDocumentViewerDecoder, WarDocumentViewerDocumentHandle } from './viewer-types.js';

/** Opens a decoder fixture using either open() or legacy decode(). */
async function openConformanceFixture(decoder: WarDocumentViewerDecoder, bytes: Uint8Array, signal?: AbortSignal): Promise<WarDocumentViewerDocumentHandle> {
  const input = { bytes, info: { format: decoder.formats[0] ?? 'unknown', mimeType: '', fileName: 'fixture', fileSize: bytes.byteLength, pageCount: 0, loadMode: 'memory' as const, encrypted: false } };
  if (decoder.open) return decoder.open(input, signal ? { signal } : {});
  const decoded = await decoder.decode!(input, {});
  return { pageCount: decoded.pageCount, getPage: () => Promise.resolve({ render: (host) => decoded.render(host) }), dispose: () => decoded.dispose?.() };
}

/** Executes one conformance assertion and records its result. */
async function handleConformanceCheck(results: WarDocumentViewerConformanceResult[], name: string, spec: string, run: () => Promise<string | null> | string | null): Promise<void> {
  try {
    const problem = await run();
    results.push({ name, passed: problem === null, message: problem ?? 'ok', spec });
  } catch (error) {
    results.push({ name, passed: false, message: error instanceof Error ? error.message : String(error), spec });
  }
}

/** Runs valid-file open and render conformance checks against a decoder. */
async function handleBasicConformanceChecks(results: WarDocumentViewerConformanceResult[], decoder: WarDocumentViewerDecoder, fixtures: { valid: Uint8Array; corrupt: Uint8Array }): Promise<void> {
  await handleConformanceCheck(results, 
    'declares a name and at least one format',
    'decoder-interface#definition',
    () =>
      decoder.name && decoder.formats.length
        ? null
        : 'name and formats are required',
  );
  await handleConformanceCheck(results, 
    'opens a valid file with at least one page',
    'decoder-interface#open',
    async () => {
      const handle = await openConformanceFixture(decoder, fixtures.valid);
      const ok = handle.pageCount >= 1;
      handle.dispose();
      return ok ? null : 'pageCount must be 1 or more';
    },
  );
  await handleConformanceCheck(results, 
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
async function handleResilienceConformanceChecks(results: WarDocumentViewerConformanceResult[], decoder: WarDocumentViewerDecoder, fixtures: { valid: Uint8Array; corrupt: Uint8Array }): Promise<void> {
  await handleConformanceCheck(results, 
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
  await handleConformanceCheck(results, 
    'can be disposed twice',
    'decoder-interface#dispose',
    async () => {
      const handle = await openConformanceFixture(decoder, fixtures.valid);
      handle.dispose();
      handle.dispose();
      return null;
    },
  );
  await handleConformanceCheck(results, 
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
export async function handleDecoderConformance(decoder: WarDocumentViewerDecoder, fixtures: { valid: Uint8Array; corrupt: Uint8Array }): Promise<WarDocumentViewerConformanceResult[]> {
  const results: WarDocumentViewerConformanceResult[] = [];
  await handleBasicConformanceChecks(results, decoder, fixtures);
  await handleResilienceConformanceChecks(results, decoder, fixtures);
  return results;
}
