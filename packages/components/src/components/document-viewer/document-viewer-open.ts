import 'lit';
import '../../base/registration.js';
import '../../base/war-element.js';
import './viewer-decoders.js';
import type { WorkerLike } from './viewer-worker-pool.js';
import { WarDocumentViewerDiagnostics, withDecodeTimeout } from './viewer-formats.js';
import './viewer-format.js';
import './viewer-loader.js';
import './viewer-styles.js';
import { WarDocumentViewerError, type WarDocumentViewerDocumentHandle, type WarDocumentViewerDecoder, type WarDocumentViewerInfo } from './viewer-types.js';
import './viewer-render-math.js';
import './viewer-render.js';
import '../../base/features.js';

/** Alias so generated wrappers can import the bare Lit type by a prefixed name. */
import { type DocumentViewerHost } from './document-viewer-host.js';
import { getDocumentViewerInternals } from './document-viewer-internals.js';
import { ABORT } from './document-viewer-constants.js';
import { requestPassword } from './document-viewer-decoders.js';

/** Executes openDocumentHandle for WarDocumentViewer. */
/** Runs optional decoder worker preprocessing off the main thread when enabled. */
async function handleDecoderWorkerPrep(host: DocumentViewerHost, decoder: WarDocumentViewerDecoder, bytes: Uint8Array, info: WarDocumentViewerInfo, diag: WarDocumentViewerDiagnostics): Promise<unknown> {
  const internals = getDocumentViewerInternals(host);
  let prepared: unknown;
  if (
    decoder.workerUrl &&
    host.worker?.enabled &&
    typeof Worker !== 'undefined'
  ) {
    const size = Math.max(1, host.worker.poolSize ?? 2);
    const url = decoder.workerUrl;
    try {
      const { WarDocumentViewerWorkerPool } = await import('./viewer-worker-pool.js');
      // A viewer removed while the code loaded keeps no pool.
      if (!host.isConnected) return prepared;
      internals.pool ??= new WarDocumentViewerWorkerPool(
        (script) => new Worker(script) as unknown as WorkerLike,
        size,
      );
      prepared = await internals.pool.run(url, {
        bytes: bytes.slice(),
        info,
      });
      diag.add('worker', `${decoder.name} prepared off the main thread`);
    } catch {
      diag.add('worker', 'worker failed, decoding on the main thread');
    }
  }
  return prepared;
}

/** Invokes decoder.open() or legacy decoder.decode() under the configured decode timeout. */
async function invokeDecoderWithTimeout(host: DocumentViewerHost, decoder: WarDocumentViewerDecoder, bytes: Uint8Array, info: WarDocumentViewerInfo, password: string | undefined, prepared: unknown, signal: AbortSignal, diag: WarDocumentViewerDiagnostics): Promise<WarDocumentViewerDocumentHandle> {
      const handle = await withDecodeTimeout(
        host.policy?.decodeTimeoutMs,
        async () => {
          if (decoder.open)
            return decoder.open(
              { bytes, info },
              {
                ...(password === undefined ? {} : { password }),
                signal: signal,
                ...(prepared === undefined ? {} : { prepared }),
              },
            );
          const decoded = await decoder.decode!(
            { bytes, info },
            password === undefined ? {} : { password },
          );
          return {
            pageCount: decoded.pageCount,
            getPage: () =>
              Promise.resolve({
                render: (host: HTMLElement) => decoded.render(host),
              }),
            dispose: () => decoded.dispose?.(),
          } satisfies WarDocumentViewerDocumentHandle;
        },
      );
      diag.add('decode', `${decoder.name}: ${handle.pageCount} page(s)`);
      return handle;
}

/** Executes openDocumentHandle. */
export async function openDocumentHandle(host: DocumentViewerHost, decoder: WarDocumentViewerDecoder, bytes: Uint8Array, info: WarDocumentViewerInfo, id: number, controller: AbortController, diag: WarDocumentViewerDiagnostics,): Promise<WarDocumentViewerDocumentHandle> {
  let password: string | undefined;
  let attempt = 0;
  const prepared = await handleDecoderWorkerPrep(host, decoder, bytes, info, diag);
  for (;;) {
    try {
      return await invokeDecoderWithTimeout(host, decoder, bytes, info, password, prepared, controller.signal, diag);
    } catch (error) {
      if ((error as { code?: string } | null)?.code !== 'password')
        throw error;
      info.encrypted = true;
      attempt += 1;
      const limit = host.maxPasswordAttempts;
      if (limit > 0 && attempt > limit)
        throw new WarDocumentViewerError(
          'password',
          'Too many wrong passwords.',
          {
            subtype: 'attempts',
          },
        );
      const reason = attempt === 1 ? 'need' : 'incorrect';
      if (reason === 'incorrect')
        host.emit('passwordincorrect', { loadId: id, attempt });
      const entered = await requestPassword(host, 
        { attempt, reason },
        controller.signal,
      );
      if (entered === null || controller.signal.aborted || id !== host.loadId)
        throw ABORT();
      password = entered;
    }
  }

}
