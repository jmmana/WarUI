import {
  html,
  nothing,
  type PropertyDeclarations,
  type PropertyValues,
  type TemplateResult,
} from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { createBuiltInDecoders } from './viewer-decoders.js';
import {
  createConverterDecoder,
  WarDocumentViewerWorkerPool,
  type WorkerLike,
} from './viewer-extend.js';
import {
  checkPolicy,
  decideFormat,
  WarDocumentViewerDiagnostics,
  WarDocumentViewerRegistry,
  runDecoderConformance,
  withDecodeTimeout,
  type WarDocumentViewerConformanceResult,
} from './viewer-formats.js';
import {
  detectFormat,
  formatFromHint,
  isAccepted,
  makeInfo,
} from './viewer-format.js';
import {
  isAbort,
  loadBytes,
  type ChunkState,
  type LoaderOptions,
} from './viewer-loader.js';
import { viewerStyles } from './viewer-styles.js';
import {
  WarDocumentViewerError,
  type WarDocumentViewerAuthChallenge,
  type WarDocumentViewerCapabilities,
  type WarDocumentViewerConverter,
  type WarDocumentViewerDecoderLoader,
  type WarDocumentViewerDetection,
  type WarDocumentViewerDiagnosticEntry,
  type WarDocumentViewerDiagnosticsOptions,
  type WarDocumentViewerDocumentHandle,
  type WarDocumentViewerFallback,
  type WarDocumentViewerImageOptions,
  type WarDocumentViewerMarkdownOptions,
  type WarDocumentViewerPolicy,
  type WarDocumentViewerSvgOptions,
  type WarDocumentViewerTextOptions,
  type WarDocumentViewerWorkerOptions,
  type WarDocumentViewerDecoder,
  type WarDocumentViewerErrorCode,
  type WarDocumentViewerFetch,
  type WarDocumentViewerInfo,
  type WarDocumentViewerLoadState,
  type WarDocumentViewerPasswordProvider,
  type WarDocumentViewerProgress,
  type WarDocumentViewerRetry,
  type WarDocumentViewerSource,
  type WarDocumentViewerSourceEncoding,
  type WarDocumentViewerTemplateContext,
} from './viewer-types.js';
import {
  DEFAULT_MAX_CANVAS_DIMENSION,
  DEFAULT_MAX_CANVAS_PIXELS,
} from './viewer-render-math.js';
import {
  isLayerName,
  LAYER_ORDER,
  WarDocumentViewerRenderer,
} from './viewer-render.js';
import type {
  WarDocumentViewerLayerName,
  WarDocumentViewerLayers,
  WarDocumentViewerTiling,
  WarDocumentViewerProgressive,
  WarDocumentViewerRenderDiagnostics,
} from './viewer-render-types.js';
import { defineFeatures } from '../../base/features.js';

/** Alias so generated wrappers can import the bare Lit type by a prefixed name. */
import type { WarDocumentViewer } from './war-document-viewer.js';
import { type DocumentViewerHost } from './document-viewer-host.js';
import { getDocumentViewerInternals } from './document-viewer-internals.js';
import { setLoadState } from './document-viewer-lifecycle.js';

/** Executes requestPassword for WarDocumentViewer. */
export async function requestPassword(host: DocumentViewerHost, request: { attempt: number; reason: 'need' | 'incorrect' }, signal: AbortSignal,): Promise<string | null> {
  const internals = getDocumentViewerInternals(host);
  host.emit('passwordrequired', { loadId: host.loadId, ...request });
  if (host.passwordProvider) {
    try {
      return await host.passwordProvider(request);
    } catch {
      return null;
    }
  }
  host.passwordPrompt = request;
  setLoadState(host, 'password');
  return new Promise<string | null>((resolve) => {
    internals.passwordResolve = resolve;
    signal.addEventListener('abort', () => resolve(null), { once: true });
  }).finally(() => {
    internals.passwordResolve = null;
    if (host.loadState === 'password') setLoadState(host, 'loading');
  });

}

/** Executes buildDecoderRegistry for WarDocumentViewer. */
export function buildDecoderRegistry(host: DocumentViewerHost): WarDocumentViewerRegistry {
  const internals = getDocumentViewerInternals(host);
  const registry = new WarDocumentViewerRegistry(internals.builtIns);
  for (const decoder of host.decoders ?? [])
    registry.register(decoder, { override: true });
  for (const entry of internals.registered)
    registry.register(entry.decoder, { override: entry.override });
  for (const converter of host.converters ?? []) {
    let decoder = internals.converterDecoders.get(converter);
    if (!decoder) {
      decoder = createConverterDecoder(converter, {
        registry: () => buildDecoderRegistry(host),
        start: (detail) => host.emit('conversionstart', detail),
        end: (detail) => host.emit('conversionend', detail),
      });
      internals.converterDecoders.set(converter, decoder);
    }
    registry.register(decoder, { override: true });
  }
  return registry;

}

/** Registers a decoder for a format; an existing name needs `override`. */
export function registerDecoder(host: DocumentViewerHost, decoder: WarDocumentViewerDecoder, options: { override?: boolean } = {},): void {
  const internals = getDocumentViewerInternals(host);
  const registry = buildDecoderRegistry(host);
  if (
    !options.override &&
    registry.getDecoders().some((d) => d.name === decoder.name)
  )
    throw new Error(`A decoder named ${decoder.name} is already registered.`);
  internals.registered = internals.registered.filter(
    (e) => e.decoder.name !== decoder.name,
  );
  internals.registered.push({ decoder, override: options.override === true });

}

/** Removes a registered decoder by name. */
export function unregisterDecoder(host: DocumentViewerHost, name: string): boolean {
  const internals = getDocumentViewerInternals(host);
  const before = internals.registered.length;
  internals.registered = internals.registered.filter((e) => e.decoder.name !== name);
  return internals.registered.length !== before;

}

/** Decoders in the order they are tried. */
export function getDecoders(host: DocumentViewerHost): WarDocumentViewerDecoder[] {
  return buildDecoderRegistry(host).getDecoders();

}

/** Runs the conformance checks on a decoder. */
export async function runConformance(host: DocumentViewerHost, decoder: WarDocumentViewerDecoder, fixtures: { valid: Uint8Array; corrupt: Uint8Array },): Promise<WarDocumentViewerConformanceResult[]> {
  return runDecoderConformance(decoder, fixtures);

}

/** The detection and decoding timeline of the last load. */
export function getDiagnostics(host: DocumentViewerHost): WarDocumentViewerDiagnosticEntry[] {
  return [...host.diagnosticsLog];

}

/** Executes loadLazyDecoder for WarDocumentViewer. */
export async function loadLazyDecoder(host: DocumentViewerHost, format: string, registry: WarDocumentViewerRegistry,): Promise<WarDocumentViewerDecoder | undefined> {
  const internals = getDocumentViewerInternals(host);
  const started = Date.now();
  host.emit('decoderloadstart', { format });
  try {
    const decoder = await host.decoderLoader!(format, host.assetBaseUrl);
    registry.register(decoder, { override: true });
    internals.registered = internals.registered.filter(
      (e) => e.decoder.name !== decoder.name,
    );
    internals.registered.push({ decoder, override: true });
    host.emit('decoderloadend', {
      format,
      name: decoder.name,
      ms: Date.now() - started,
      ok: true,
    });
    return decoder;
  } catch (cause) {
    host.emit('decoderloadend', {
      format,
      ok: false,
      ms: Date.now() - started,
      cause,
    });
    return undefined;
  }

}

/** Executes renderDocumentPages for WarDocumentViewer. */
export async function renderDocumentPages(host: DocumentViewerHost, handle: WarDocumentViewerDocumentHandle, id: number, signal: AbortSignal,): Promise<void> {
  const internals = getDocumentViewerInternals(host);
  await internals.renderer.start(handle, id, signal);

}
