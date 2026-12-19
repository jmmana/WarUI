import { ScrollAreaBaseAppearanceProperties } from './scroll-area-base-appearance-properties.js';
import type { WarScrollAreaMessages } from './scroll-area-messages.js';
import { type WarScrollAreaMomentum, type WarScrollAreaShadows, type WarScrollAreaEdgeFeedback, type WarScrollAreaCommand, type WarScrollAreaTooltipFormat, defaultTrue } from './scroll-area-types.js';
import { isolate } from './scroll-area-layout.js';
import { storage, announce } from './scroll-area-navigation.js';
import { shift } from './scroll-area-activity.js';
import type { PropertyDeclarations } from 'lit';

/** Propiedades reactivas de anclaje, snap, persistencia, gestos, teclado, zoom y localización. */
export class ScrollAreaBaseBehaviorProperties extends ScrollAreaBaseAppearanceProperties {
  static override properties: PropertyDeclarations = {
    persistStorage: { type: String, attribute: 'persist-storage' },
    hashScroll: { type: Boolean, attribute: 'hash-scroll' },
    anchorOffset: { type: Number, attribute: 'anchor-offset' },
    loadThreshold: { type: Number, attribute: 'load-threshold' },
    loading: { type: Boolean, reflect: true },
    exhausted: { type: Boolean },
    reachEndThreshold: { type: Number, attribute: 'reach-end-threshold' },
    throttle: { type: Number },
    virtualSize: { type: Number, attribute: 'virtual-size' },
    wheelSpeed: { type: Number, attribute: 'wheel-speed' },
    wheelToHorizontal: { type: Boolean, attribute: 'wheel-to-horizontal' },
    shiftWheelHorizontal: {
      converter: defaultTrue,
      attribute: 'shift-wheel-horizontal',
    },
    wheelPassive: { type: Boolean, attribute: 'wheel-passive' },
    momentum: { type: String },
    friction: { type: Number },
    dragToScroll: { type: Boolean, attribute: 'drag-to-scroll' },
    dragThreshold: { type: Number, attribute: 'drag-threshold' },
    locked: { type: Boolean, reflect: true },
    scrollShadows: { type: String, attribute: 'scroll-shadows' },
    edgeSize: { type: Number, attribute: 'edge-size' },
    edgeFeedback: { type: String, attribute: 'edge-feedback' },
    pullToRefresh: { type: Boolean, attribute: 'pull-to-refresh' },
    pullThreshold: { type: Number, attribute: 'pull-threshold' },
    refreshing: { type: Boolean, reflect: true },
    autoScrollOnDrag: { type: Boolean, attribute: 'auto-scroll-on-drag' },
    autoScrollSpeed: { type: Number, attribute: 'auto-scroll-speed' },
    autoScrollZone: { type: Number, attribute: 'auto-scroll-zone' },
    keyboard: { converter: defaultTrue },
    keyStep: { type: Number, attribute: 'key-step' },
    pageStepRatio: { type: Number, attribute: 'page-step-ratio' },
    keymap: { type: Object },
    zoom: { type: Number },
    zoomable: { type: Boolean },
    zoomOrigin: { type: String, attribute: 'zoom-origin' },
    label: { type: String },
    labelledby: { type: String },
    focusableWhenScrollable: {
      converter: defaultTrue,
      attribute: 'focusable-when-scrollable',
    },
    accessibleScrollbars: { type: Boolean, attribute: 'accessible-scrollbars' },
    announceBoundaries: { type: Boolean, attribute: 'announce-boundaries' },
    itemSelector: { type: String, attribute: 'item-selector' },
    locale: { type: String },
    numberingSystem: { type: String, attribute: 'numbering-system' },
    messages: { type: Object },
    isolateBidi: { converter: defaultTrue, attribute: 'isolate-bidi' },
    showPositionTooltip: { type: Boolean, attribute: 'show-position-tooltip' },
    formatTooltip: { attribute: false },
    announcement: { state: true },
    tip: { state: true },
    pull: { state: true },
    glow: { state: true },
  };

  declare persistStorage: 'local' | 'session';

  declare hashScroll: boolean;

  declare anchorOffset: number;

  declare loadThreshold: number;

  declare loading: boolean;

  declare exhausted: boolean;

  declare reachEndThreshold: number;

  declare throttle: number;

  declare virtualSize: number;

  declare wheelSpeed: number;

  declare wheelToHorizontal: boolean;

  declare shiftWheelHorizontal: boolean;

  declare wheelPassive: boolean;

  declare momentum: WarScrollAreaMomentum;

  declare friction: number;

  declare dragToScroll: boolean;

  declare dragThreshold: number;

  declare locked: boolean;

  declare scrollShadows: WarScrollAreaShadows | undefined;

  declare edgeSize: number | undefined;

  declare edgeFeedback: WarScrollAreaEdgeFeedback;

  declare pullToRefresh: boolean;

  declare pullThreshold: number;

  declare refreshing: boolean;

  declare autoScrollOnDrag: boolean;

  declare autoScrollSpeed: number;

  declare autoScrollZone: number;

  declare keyboard: boolean;

  declare keyStep: number;

  declare pageStepRatio: number;

  declare keymap: Record<string, WarScrollAreaCommand> | undefined;

  declare zoom: number;

  declare zoomable: boolean;

  declare zoomOrigin: 'pointer' | 'center' | 'start';

  declare label: string;

  declare labelledby: string;

  declare focusableWhenScrollable: boolean;

  declare accessibleScrollbars: boolean;

  declare announceBoundaries: boolean;

  declare itemSelector: string;

  declare locale: string;

  declare numberingSystem: string;

  declare messages: Partial<WarScrollAreaMessages> | undefined;

  declare isolateBidi: boolean;

  declare showPositionTooltip: boolean;

  declare formatTooltip: WarScrollAreaTooltipFormat | undefined;

  declare private announcement: string;

  declare private tip: string;

  declare private pull: string;

  declare private glow: string;

  constructor() {
    super();
    this.persistStorage = 'session';
    this.hashScroll = false;
    this.anchorOffset = 0;
    this.loadThreshold = 0;
    this.loading = false;
    this.exhausted = false;
    this.reachEndThreshold = 24;
    this.throttle = 0;
    this.virtualSize = 0;
    this.wheelSpeed = 1;
    this.wheelToHorizontal = false;
    this.shiftWheelHorizontal = true;
    this.wheelPassive = false;
    this.momentum = 'native';
    this.friction = 0.92;
    this.dragToScroll = false;
    this.dragThreshold = 4;
    this.locked = false;
    this.edgeFeedback = 'none';
    this.pullToRefresh = false;
    this.pullThreshold = 60;
    this.refreshing = false;
    this.autoScrollOnDrag = false;
    this.autoScrollSpeed = 8;
    this.autoScrollZone = 32;
    this.keyboard = true;
    this.keyStep = 40;
    this.pageStepRatio = 0.9;
    this.zoom = 1;
    this.zoomable = false;
    this.zoomOrigin = 'pointer';
    this.label = '';
    this.labelledby = '';
    this.focusableWhenScrollable = true;
    this.accessibleScrollbars = false;
    this.announceBoundaries = false;
    this.itemSelector = '';
    this.locale = '';
    this.numberingSystem = '';
    this.isolateBidi = true;
    this.showPositionTooltip = false;
    this.announcement = '';
    this.tip = '';
    this.pull = '';
    this.glow = '';
  }
}
