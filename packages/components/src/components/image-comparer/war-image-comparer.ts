import { type PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarKitElement } from '../../base/war-kit-element.js';
import { en as imageComparerMessages } from '@warlockcode/warui-core/i18n/messages/image-comparer';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';

import { imageComparerStyles } from './image-comparer-styles.js';
import { type WarImageComparerMode, type WarImageComparerNote, type WarImageComparerPair, type WarImageComparerView } from './image-comparer-types.js';

export type {
  WarImageComparerMode,
  WarImageComparerNote,
  WarImageComparerPair,
  WarImageComparerView,
};

registerMessages('image-comparer', 'en', imageComparerMessages);




import { getImageComparerHost } from './image-comparer-host.js';
import { ImageComparerBaseSourceProperties } from './image-comparer-base-source-properties.js';

/**
 * Compares two images with a divider, side by side, blended, as a difference
 * or through a lens, and measures what changed in the browser.
 * @tag war-image-comparer
 * @fires war-change - The position changed. Detail: `{ position, cause }`.
 * @fires war-drag-start - Dragging began.
 * @fires war-drag-end - Dragging ended.
 * @fires war-view - Zoom, pan or rotation changed.
 * @fires war-compare - A comparison finished. Detail: the result.
 * @fires war-review - A pair was approved or rejected.
 * @csspart stage - Area holding both images.
 * @csspart divider - The line between the images.
 * @csspart handle - The knob on the divider.
 * @csspart before - First image.
 * @csspart after - Second image.
 * @csspart label - Before and after labels.
 */
export class WarImageComparer extends ImageComparerBaseSourceProperties {
  static readonly suffix = 'image-comparer';


  /** Loaded when one of their properties is set; `image-comparer/full` loads all. */
  static override features = defineFeatures({
    tools: { props: [], load: () => import('./features/tools.js') },
    tiles: {
      props: { beforeTiles: null, afterTiles: null },
      load: () => import('./features/tiles.js'),
    },
    analysis: {
      props: {
        showHistogram: false,
        sampleColor: false,
        detect: '',
        beforeText: '',
        afterText: '',
        diffSource: null,
      },
      load: () => import('./features/analysis.js'),
    },
    panels: {
      props: {
        showMetadata: false,
        diagnosticsPanel: false,
        review: false,
        thumbnails: false,
        pairs: [],
      },
      load: () => import('./features/panels.js'),
    },
    overlays: {
      props: {
        ruler: false,
        crosshair: false,
        minimap: false,
        notes: [],
        annotating: false,
        dividers: [],
      },
      load: () => import('./features/overlays.js'),
    },
  });




  static override styles = [WarKitElement.styles, imageComparerStyles];


  /** Restores the saved divider position when the element connects. @exception default-path */
  override connectedCallback(): void {
    super.connectedCallback();
    const saved = this.load<number | null>(null);
    if (saved !== null) this.position = saved;
    // Server markup: the first two <img> children are the before and after
    // pictures, so the page works before scripts run and hydrates unchanged.
    if (!this.beforeSrc && !this.afterSrc) {
      const [first, second] = [
        ...this.querySelectorAll<HTMLImageElement>(':scope > img'),
      ];
      if (first && second) {
        this.beforeSrc = first.getAttribute('src') ?? '';
        this.afterSrc = second.getAttribute('src') ?? '';
        this.beforeLabel ||= first.getAttribute('alt') ?? '';
        this.afterLabel ||= second.getAttribute('alt') ?? '';
      }
    }
  }


  /** Named combinations for screenshot and accessibility checks. */
  static readonly referenceStates: Record<string, Record<string, unknown>> = {
    slider: {},
    side: { mode: 'side' },
    overlay: { mode: 'overlay' },
    difference: { mode: 'difference' },
    lens: { mode: 'lens' },
    toggle: { mode: 'toggle' },
    vertical: { orientation: 'vertical' },
    swapped: { swapped: true },
    value: { showValue: true },
    rtl: { dir: 'rtl' },
  };


  /** Applies the start position before each render. @exception default-path */
  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    if (changed.has('start') && !changed.has('position'))
      this.position = this.start;
    if ((!this.hasUpdated || changed.get('pairs') !== undefined) &&
      this.pairs[this.index]) {
      this.beforeSrc = this.pairs[this.index]!.before;
      this.afterSrc = this.pairs[this.index]!.after;
    }
  }


  /** Reacts to changed properties after each render. @exception default-path */
  protected override updated(changed: PropertyValues): void {
    const host = getImageComparerHost(this);
    super.updated(changed);
    if (
      changed.get('showMetadata') !== undefined ||
      changed.has('beforeSrc') ||
      changed.has('afterSrc')
    ) {
      host.metadata = null;
      void host.loadMetadata();
    }
    if (
      changed.get('showHistogram') !== undefined ||
      changed.has('beforeSrc') ||
      changed.has('afterSrc')
    )
      void host.loadHistogram();
    if (changed.has('detect') &&
      (changed.get('detect') !== undefined || changed.has('beforeSrc')) &&
      this.detect === 'structural')
      void this.detectChanges();
    if (changed.has('beforeText') || changed.has('afterText'))
      if (this.beforeText || this.afterText) this.textDiff();
    if (!changed.has('autoplay') && !changed.has('position')) return;
    if (this.autoplay && this.motion !== 'reduce')
      this.later(
        'sweep',
        () => {
          if (this.position >= this.max) host.sweep = -1;
          if (this.position <= this.min) host.sweep = 1;
          this.setPosition(this.position + host.sweep * 2, 'autoplay');
        },
        50,
      );
    else this.cancelLater('sweep');
  }
}

defineWarElement('image-comparer', WarImageComparer);

declare global {
  interface HTMLElementTagNameMap {
    'war-image-comparer': WarImageComparer;
  }
}
