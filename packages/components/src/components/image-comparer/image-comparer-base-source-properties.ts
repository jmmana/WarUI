import type { WarImageComparerMode } from './image-comparer-types.js';
import { ImageComparerBaseViewProperties } from './image-comparer-base-view-properties.js';

/** Source, label, mode and position properties of the image comparer. */
export abstract class ImageComparerBaseSourceProperties extends ImageComparerBaseViewProperties {
  static override properties = {
    ...ImageComparerBaseViewProperties.properties,
    beforeSrc: { attribute: 'before-src' },

    afterSrc: { attribute: 'after-src' },

    beforeSrcset: { attribute: 'before-srcset' },

    afterSrcset: { attribute: 'after-srcset' },

    beforeLabel: { attribute: 'before-label' },

    afterLabel: { attribute: 'after-label' },

    caption: {},

    credit: {},

    mode: { reflect: true },

    orientation: { reflect: true },

    position: { type: Number },

    start: { type: Number },

    dividers: { attribute: false },

    snap: {},

    step: { type: Number },

    min: { type: Number },

    max: { type: Number },

    dragMode: { attribute: 'drag-mode' },

    handle: { reflect: true },

    hint: { type: Boolean },

    showValue: { type: Boolean, attribute: 'show-value' },

    swapped: { type: Boolean, reflect: true },

    autoplay: { type: Boolean, reflect: true },

    opacity: { type: Number },

    other: { type: Boolean, reflect: true },

    lensSize: { type: Number, attribute: 'lens-size' },

    fit: {},
  };



  declare beforeSrc: string;

  declare afterSrc: string;

  declare beforeSrcset: string;

  declare afterSrcset: string;

  declare beforeLabel: string;

  declare afterLabel: string;

  declare caption: string;

  declare credit: string;

  declare mode: WarImageComparerMode;

  declare orientation: 'horizontal' | 'vertical';

  /** Share of the first image, 0 to 100. */
  declare position: number;

  declare start: number;

  /** Extra images, each shown from its position on. */
  declare dividers: { src: string; at: number; label?: string }[];

  /** Positions the divider settles on, such as `0 25 50 75 100`. */
  declare snap: string;

  declare step: number;

  declare min: number;

  declare max: number;

  declare dragMode: 'anywhere' | 'handle' | 'hover';

  declare handle: 'round' | 'square' | 'bar';

  declare hint: boolean;

  declare showValue: boolean;

  declare swapped: boolean;

  declare autoplay: boolean;

  declare opacity: number;

  /** In toggle mode, shows the second image. */
  declare other: boolean;

  declare lensSize: number;

  declare fit: 'contain' | 'cover' | 'fill';

  constructor() {
    super();
    this.beforeSrc = '';
    this.afterSrc = '';
    this.beforeSrcset = '';
    this.afterSrcset = '';
    this.beforeLabel = '';
    this.afterLabel = '';
    this.caption = '';
    this.credit = '';
    this.mode = 'slider';
    this.orientation = 'horizontal';
    this.position = 50;
    this.start = 50;
    this.dividers = [];
    this.snap = '';
    this.step = 1;
    this.min = 0;
    this.max = 100;
    this.dragMode = 'anywhere';
    this.handle = 'round';
    this.hint = false;
    this.showValue = false;
    this.swapped = false;
    this.autoplay = false;
    this.opacity = 0.5;
    this.other = false;
    this.lensSize = 90;
    this.fit = 'cover';
  }

}
