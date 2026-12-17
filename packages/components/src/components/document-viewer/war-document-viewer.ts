import { type PropertyDeclarations } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LAYER_ORDER } from './viewer-render.js';
import type { WarDocumentViewerLayerName } from './viewer-render-types.js';
import { viewerStyles } from './viewer-styles.js';
import { defineFeatures } from '../../base/features.js';
import type { WarDocumentViewerTemplateResult } from './document-viewer-constants.js';
import { load } from './document-viewer-loading.js';
import { DocumentViewerBaseSourceProperties } from './document-viewer-base-source-properties.js';
import { DocumentViewerBaseDecoderProperties } from './document-viewer-base-decoder-properties.js';
import { DocumentViewerBaseRenderProperties } from './document-viewer-base-render-properties.js';

/** Alias so generated wrappers can import the bare Lit type by a prefixed name. */
export type { WarDocumentViewerTemplateResult };

/**
 * A free document viewer: opens documents from URLs, memory, files, base64 and
 * streams, with typed loading states, retry, cancellation and password prompts.
 *
 * Built-in decoders paint images, SVG, text and Markdown, and read PDF
 * structure (page count, encryption). Painting PDF pages needs a decoder
 * plug-in registered through `decoders`.
 *
 * @tag war-document-viewer
 * @fires {CustomEvent} war-loadstart - A load began.
 * @fires {CustomEvent} war-loadprogress - Bytes arrived.
 * @fires {CustomEvent} war-loadcomplete - The document opened.
 * @fires {CustomEvent} war-loaderror - A load or a rejected file failed.
 * @fires {CustomEvent} war-loadcancelled - A load was cancelled or replaced.
 * @fires {CustomEvent} war-loadretry - A failed request will be retried.
 * @fires {CustomEvent} war-loadstatechange - The load state changed.
 * @fires {CustomEvent} war-fileopen - A user chose or dropped a file.
 * @fires {CustomEvent} war-passwordrequired - The document needs a password.
 * @fires {CustomEvent} war-chunkloaded - A range chunk arrived.
 * @fires {CustomEvent} war-firstpagerendered - The first page is visible.
 * @fires {CustomEvent} war-documentinteractive - The document can be used.
 * @fires {CustomEvent} war-documentclosed - The document was closed.
 * @fires {CustomEvent} war-pagerendered - One page finished with all its enabled layers.
 * @fires {CustomEvent} war-layerchange - A layer was turned on or off.
 * @fires {CustomEvent} war-renderqualityclamped - A canvas was rendered at a lower scale than requested.
 * @fires {CustomEvent} war-workerready - The render worker started.
 * @fires {CustomEvent} war-workererror - The render worker failed to start or crashed.
 * @fires {CustomEvent} war-renderfallback - Rendering moved to the main thread.
 * @fires {CustomEvent} war-rendererror - A page failed to render.
 * @fires {CustomEvent} war-previewrendered - A low-resolution preview of a page was shown.
 * @fires {CustomEvent} war-tilerendered - A tile of a zoomed page was painted.
 * @fires {CustomEvent} war-pixelratiochange - The device pixel ratio changed.
 * @csspart viewer - The outer frame.
 * @csspart pages - The page container.
 */
export class WarDocumentViewer extends DocumentViewerBaseRenderProperties {
  static override properties: PropertyDeclarations = {
    ...DocumentViewerBaseSourceProperties.properties,
    ...DocumentViewerBaseDecoderProperties.properties,
    ...DocumentViewerBaseRenderProperties.properties,
  };

  static override styles = [WarElement.styles, viewerStyles];

  /** The built-in layers from the bottom to the top. */
  static readonly layerOrder: readonly WarDocumentViewerLayerName[] =
    LAYER_ORDER;

  /** Loaded when one of their properties is set; `document-viewer/full` loads all. */
  static override features = defineFeatures({
    password: {
      props: {
        passwordPrompt: null,
        passwordProvider: null,
        passwordPromptTemplate: null,
      },
      load: () => import('./features/password.js'),
    },
    fallback: {
      props: { fallback: {}, errorTemplate: null, lastError: null },
      load: () => import('./features/fallback.js'),
    },
    fileDrop: {
      props: {
        showOpenButton: false,
        allowDrop: false,
        dropOverlayTemplate: null,
        dragging: false,
      },
      load: () => import('./features/file-drop.js'),
    },
  });
}

defineWarElement('document-viewer', WarDocumentViewer);

declare global {
  interface HTMLElementTagNameMap {
    'war-document-viewer': WarDocumentViewer;
  }
}
