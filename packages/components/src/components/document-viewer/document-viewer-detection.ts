import 'lit';
import '../../base/registration.js';
import '../../base/war-element.js';
import './viewer-decoders.js';
import './viewer-extend.js';
import { checkPolicy, decideFormat, WarDocumentViewerDiagnostics, WarDocumentViewerRegistry } from './viewer-formats.js';
import { isAccepted } from './viewer-format.js';
import { type LoadedBytes } from './viewer-loader.js';
import './viewer-styles.js';
import { WarDocumentViewerError, type WarDocumentViewerDocumentHandle, type WarDocumentViewerPolicy, type WarDocumentViewerDecoder, type WarDocumentViewerInfo } from './viewer-types.js';
import './viewer-render-math.js';
import './viewer-render.js';
import '../../base/features.js';

/** Alias so generated wrappers can import the bare Lit type by a prefixed name. */
import { type DocumentViewerHost } from './document-viewer-host.js';
import { getDocumentViewerInternals } from './document-viewer-internals.js';
import { mimeOf } from './document-viewer-constants.js';
import { loadLazyDecoder, renderDocumentPages } from './document-viewer-decoders.js';
import { disposeCurrentDocument, setLoadState } from './document-viewer-lifecycle.js';
import './document-viewer-open.js';

/**
* Opens a document. Resolves with its info, or null when the load was
* cancelled or replaced; rejects with a typed error otherwise.
*
* @param source A new source; omitted, the `source` property is used.
*/
/** Classifies a load failure as cancellation or WarDocumentViewerError and emits failure state. */

/** Validates that a detected format and decoder satisfy policy and acceptedTypes. */
function assertFormatAccepted(host: DocumentViewerHost, decision: ReturnType<typeof decideFormat>, mime: string, policy: WarDocumentViewerPolicy): void {
    checkPolicy(policy, { format: decision.format });
    if (!isAccepted({ format: decision.format, mime }, host.acceptedTypes))
      throw new WarDocumentViewerError(
        'unsupported-type',
        `Format ${decision.format} is not accepted.`,
        { subtype: decision.format },
      );
}

/** Checks size policy, detects document format, resolves a decoder, and validates acceptance. */
export async function detectAndResolveDecoder(host: DocumentViewerHost, loaded: LoadedBytes, id: number, registry: WarDocumentViewerRegistry, policy: WarDocumentViewerPolicy, diag: WarDocumentViewerDiagnostics) {
  const internals = getDocumentViewerInternals(host);
    checkPolicy(policy, { bytes: loaded.bytes.byteLength });
    const decision = decideFormat({
      bytes: loaded.bytes,
      mimeType: loaded.mimeType,
      fileName: loaded.fileName,
      explicit: host.formatHint,
      detection: host.detection ?? {},
      decoders: registry.getDecoders(),
    });
    diag.add(
      'detect',
      decision.considered
        .map((c) => `${c.signal}=${c.format ?? '-'}`)
        .join(' ') + ` -> ${decision.format} (${decision.signal})`,
    );
    internals.lastFacts.format = decision.format;
    const mime = mimeOf(decision.format);
    let decoder =
      decision.format === 'unknown'
        ? undefined
        : registry.find(decision.format);
    if (!decoder && host.decoderLoader && decision.format !== 'unknown')
      decoder = await loadLazyDecoder(host, decision.format, registry);
    host.emit('formatdetected', {
      loadId: id,
      format: decision.format,
      signal: decision.signal,
      decoder: decoder?.name ?? null,
      considered: decision.considered,
    });
    if (decision.mismatch)
      host.emit('formatmismatch', { loadId: id, ...decision.mismatch });
    if (decision.format === 'unknown' || !decoder) {
      host.emit('unsupportedformat', {
        loadId: id,
        format: decision.format,
        fileName: loaded.fileName,
        fileSize: loaded.bytes.byteLength,
      });
      throw new WarDocumentViewerError(
        'unsupported-type',
        `No decoder is registered for ${decision.format}.`,
        { subtype: decision.format },
      );
    }
    assertFormatAccepted(host, decision, mime, policy);
  return { decision, mime, decoder };
}

/** Commits the opened document handle, renders pages, and emits completion diagnostics/events. */
export async function commitLoadedDocument(host: DocumentViewerHost, handle: WarDocumentViewerDocumentHandle, info: WarDocumentViewerInfo, bytes: Uint8Array, decoder: WarDocumentViewerDecoder, id: number, controller: AbortController, diag: WarDocumentViewerDiagnostics): Promise<WarDocumentViewerInfo> {
  const internals = getDocumentViewerInternals(host);
    disposeCurrentDocument(host);
    internals.current = { handle, info, bytes: bytes };
    host.passwordPrompt = null;
    host.documentInfo = info;
    host.capabilities = { ...(decoder.capabilities ?? {}) };
    host.emit('capabilitieschange', {
      loadId: id,
      capabilities: host.capabilities,
    });
    setLoadState(host, 'loaded');
    await host.updateComplete;
    await renderDocumentPages(host, handle, id, controller.signal);
    diag.add('render', `${handle.pageCount} page(s)`);
    host.diagnosticsLog = diag.entries;
    if (diag.enabled)
      host.emit('diagnostics', { loadId: id, entries: diag.entries });
    if (!internals.firstPage) {
      internals.firstPage = true;
      host.emit('firstpagerendered', { loadId: id });
    }
    host.emit('documentinteractive', { loadId: id });
    host.emit('loadcomplete', {
      loadId: id,
      info,
      metadata: handle.metadata ?? {},
    });
    return info;
}

