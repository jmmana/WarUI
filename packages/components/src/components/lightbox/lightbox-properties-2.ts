import { defaultTrueConverter } from '../../base/converters.js';
import { type WarLightboxItem } from './lightbox-model.js';
import { type WarLightboxLoader } from './lightbox-types.js';
import { type PropertyDeclarations } from 'lit';
import { LightboxProperties1 } from './lightbox-properties-1.js';

/** Reactive properties group 2 of the lightbox. */
export class LightboxProperties2 extends LightboxProperties1 {
  static override properties: PropertyDeclarations = {
    keyboard: { converter: defaultTrueConverter },
    keymap: { type: Object },
    swipe: { converter: defaultTrueConverter },
    dragThreshold: { type: Number, attribute: 'drag-threshold' },
    thumbnails: { type: Boolean },
    thumbPosition: { attribute: 'thumb-position' },
    thumbSize: { type: Number, attribute: 'thumb-size' },
    thumbSource: { attribute: false },
    preload: { type: Number },
    cacheSize: { type: Number, attribute: 'cache-size' },
    autoplay: { type: Boolean },
    interval: { type: Number },
    loadMore: { attribute: false },
    hasMore: { type: Boolean, attribute: 'has-more' },
    filter: {},
    selectable: { type: Boolean },
    selection: { type: Array },
    compare: { type: Boolean },
    comparePair: { type: Array, attribute: 'compare-pair' },
    zoomable: { converter: defaultTrueConverter },
    wheelZoom: { attribute: 'wheel-zoom', converter: defaultTrueConverter },
    minZoom: { type: Number, attribute: 'min-zoom' },
    maxZoom: { type: Number, attribute: 'max-zoom' },
    zoomStep: { type: Number, attribute: 'zoom-step' },
    doubleTap: { attribute: 'double-tap' },
    panLimit: { attribute: 'pan-limit', converter: defaultTrueConverter },
    inertia: { type: Boolean },
    minimap: { type: Boolean },
    minimapPosition: { attribute: 'minimap-position' },
    gestures: { type: Array },
    keepView: { type: Boolean, attribute: 'keep-view' },
    inspector: { type: Boolean },
    zoomMedia: { type: Boolean, attribute: 'zoom-media' },
    lockPlayer: { type: Boolean, attribute: 'lock-player' },
  };

  declare keyboard: boolean;

  declare keymap: Record<string, string> | null;

  declare swipe: boolean;

  declare dragThreshold: number;

  declare thumbnails: boolean;

  declare thumbPosition: 'bottom' | 'start' | 'end';

  declare thumbSize: number | null;

  declare thumbSource: ((item: WarLightboxItem) => string) | null;

  declare preload: number;

  declare cacheSize: number;

  declare autoplay: boolean;

  declare interval: number;

  declare loadMore: WarLightboxLoader | null;

  declare hasMore: boolean;

  declare filter: string;

  declare selectable: boolean;

  declare selection: readonly number[];

  declare compare: boolean;

  declare comparePair: readonly number[] | null;

  declare zoomable: boolean;

  declare wheelZoom: boolean;

  declare minZoom: number;

  declare maxZoom: number;

  declare zoomStep: number;

  declare doubleTap: 'zoom' | 'toggle' | 'none';

  declare panLimit: boolean;

  declare inertia: boolean;

  declare minimap: boolean;

  declare minimapPosition: 'bottom-start' | 'top-end';

  declare gestures: readonly ('swipe' | 'pan' | 'close')[] | null;

  declare keepView: boolean;

  declare inspector: boolean;

  declare zoomMedia: boolean;

  declare lockPlayer: boolean;

  constructor() {
    super();
    this.keyboard = this.swipe = true;
    this.keymap = null;
    this.dragThreshold = 60;
    this.thumbnails = false;
    this.thumbPosition = 'bottom';
    this.thumbSize = null;
    this.thumbSource = null;
    this.preload = 1;
    this.cacheSize = 10;
    this.autoplay = false;
    this.interval = 4000;
    this.loadMore = null;
    this.hasMore = false;
    this.filter = '';
    this.selectable = this.compare = false;
    this.selection = [];
    this.comparePair = null;
    this.zoomable = this.wheelZoom = true;
    this.minZoom = 1;
    this.maxZoom = 5;
    this.zoomStep = 1.5;
    this.doubleTap = 'toggle';
    this.panLimit = true;
    this.inertia = this.minimap = false;
    this.minimapPosition = 'bottom-start';
    this.gestures = null;
    this.keepView = this.inspector = false;
    this.zoomMedia = this.lockPlayer = false;
  }
}
