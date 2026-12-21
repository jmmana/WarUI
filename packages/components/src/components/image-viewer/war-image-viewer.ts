import { type PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarKitElement } from '../../base/war-kit-element.js';
import { en as imageViewerMessages } from '@warlockcode/warui-core/i18n/messages/image-viewer';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';

import { imageViewerStyles } from './image-viewer-styles.js';
import { type WarImageViewerItem, type WarImageViewerMark, type WarImageViewerNote, type WarImageViewerPermissions, type WarImageViewerShareInfo, type WarImageViewerView } from './image-viewer-types.js';

export type {
  WarImageViewerItem,
  WarImageViewerMark,
  WarImageViewerNote,
  WarImageViewerPermissions,
  WarImageViewerShareInfo,
  WarImageViewerView,
};

registerMessages('image-viewer', 'en', imageViewerMessages);




import { getImageViewerHost } from './image-viewer-host.js';
import { ImageViewerBaseItemProperties } from './image-viewer-base-item-properties.js';

/**
 * Shows one image of a set with zoom, pan, rotation, thumbnails, a slideshow
 * and notes. All data stays with the host.
 * @tag war-image-viewer
 * @fires war-change - The shown image changed. Detail: `{ index }`.
 * @fires war-zoom - The view changed. Detail: the view.
 * @fires war-mark - Selection, rating, tags, comments or deletion changed.
 * @fires war-action - Cancelable; download, print or share is about to run.
 * @fires war-annotate - A note was added.
 * @csspart stage - Area around the image.
 * @csspart image - The shown image.
 * @csspart toolbar - Tool buttons.
 * @csspart caption - Caption text.
 * @csspart thumbs - Thumbnail strip.
 */
export class WarImageViewer extends ImageViewerBaseItemProperties {
  static readonly suffix = 'image-viewer';


  /** Loaded when one of their properties is set; `image-viewer/full` loads all. */
  static override features = defineFeatures({
    metadata: { props: [], load: () => import('./features/metadata.js') },
    actions: { props: [], load: () => import('./features/actions.js') },
    stage: {
      props: { items: [] },
      load: () => import('./features/stage.js'),
    },
    tiles: {
      props: { tiles: null },
      load: () => import('./features/tiles.js'),
    },
    inspector: {
      props: { inspector: false, pixelGrid: false },
      load: () => import('./features/inspector.js'),
    },
    editor: {
      props: { editor: false, cropRatio: '1', straighten: 0 },
      load: () => import('./features/editor.js'),
    },
    panels: {
      props: {
        permissions: null,
        shareInfo: null,
        metadataFields: '',
        hidePrivate: false,
        diagnosticsPanel: false,
        info: false,
        editable: false,
      },
      load: () => import('./features/panels.js'),
    },
    overlays: {
      props: {
        minimap: false,
        thumbnails: false,
        grid: false,
        notes: {},
        annotating: false,
        contextMenu: false,
      },
      load: () => import('./features/overlays.js'),
    },
  });




  static override styles = [WarKitElement.styles, imageViewerStyles];


  /** Restores the saved view and registers the document listeners. @exception default-path */
  override connectedCallback(): void {
    super.connectedCallback();
    const saved = this.load<{
      index: number;
      marks: Record<string, WarImageViewerMark>;
    } | null>(null);
    if (saved) {
      this.index = saved.index;
      this.marks = saved.marks;
    }
    // Server markup: plain <img> children become the items, so the page shows
    // pictures before scripts run and the viewer takes over without a mismatch.
    if (!this.items.length) {
      const pictures = [
        ...this.querySelectorAll<HTMLImageElement>(':scope > img'),
      ];
      if (pictures.length)
        this.items = pictures.map((img) => ({
          src: img.getAttribute('src') ?? '',
          alt: img.getAttribute('alt') ?? undefined,
          caption: img.getAttribute('data-caption') ?? undefined,
        }));
    }
    const win = this.ownerDocument.defaultView;
    const fromHash = () => {
      if (!this.hashKey) return;
      const found = new RegExp(`${this.hashKey}=(\\d+)`).exec(
        win!.location.hash,
      );
      if (found) this.go(Number(found[1]) - 1);
    };
    win?.addEventListener('hashchange', fromHash);
    this.disposables.add(() =>
      win?.removeEventListener('hashchange', fromHash),
    );
    queueMicrotask(fromHash);
  }


  /** Named combinations for screenshot and accessibility checks. */
  static readonly referenceStates: Record<string, Record<string, unknown>> = {
    default: {},
    zoomed: { zoom: 2 },
    thumbnails: { thumbnails: true },
    grid: { grid: true },
    info: { info: true },
    editable: { editable: true },
    protected: { protect: true },
    'view only': {
      permissions: { download: false, print: false, share: false },
    },
    inspector: { inspector: true, zoom: 4 },
    rtl: { dir: 'rtl' },
  };


  /** Keeps the view zoom in step with the zoom property before each update. @exception default-path */
  protected override willUpdate(changed: PropertyValues): void {
    const host = getImageViewerHost(this);
    super.willUpdate(changed);
    if (changed.has('zoom') && this.zoom !== host.view.zoom)
      host.view = { ...host.view, zoom: this.zoom };
    const count = this.shown.length;
    if (count && this.index >= count) this.index = count - 1;
  }


  /** Applies the view and emits the change events after each update. @exception default-path */
  protected override updated(changed: PropertyValues): void {
    const host = getImageViewerHost(this);
    super.updated(changed);
    if (
      changed.has('index') ||
      changed.has('items') ||
      changed.has('metadataFields') ||
      changed.has('hidePrivate')
    )
      void host.loadMetadata();
    if (changed.has('playing') || changed.has('index')) {
      if (this.playing)
        this.later(
          'slide',
          () => {
            const last = this.index >= this.shown.length - 1;
            if (!this.go(last ? 0 : this.index + 1)) this.playing = false;
          },
          this.interval,
        );
      else this.cancelLater('slide');
    }
  }
}

defineWarElement('image-viewer', WarImageViewer);

declare global {
  interface HTMLElementTagNameMap {
    'war-image-viewer': WarImageViewer;
  }
}
