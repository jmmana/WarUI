import { ScrollAreaBaseApi } from './scroll-area-base-api.js';
import { type WarScrollAreaOrientation, type WarScrollAreaOverflow, type WarScrollAreaGutter, type WarScrollAreaScrollbar, type WarScrollAreaVisibility, type WarScrollAreaVariant, type WarScrollAreaSize, type WarScrollAreaColor, type WarScrollAreaTheme, type WarScrollAreaTrackClick, type WarScrollAreaChain, type WarScrollAreaOverscroll, type WarScrollAreaPrintMode, type WarScrollAreaEasing, type WarScrollAreaAnchor, type WarScrollAreaSnap, type WarScrollAreaMarker, defaultTrue } from './scroll-area-types.js';
import { repeat } from './scroll-area-input.js';
import { arrow } from './scroll-area-render.js';
import type { PropertyDeclarations } from 'lit';

/** Propiedades reactivas de tamaño, barras, tema, márgenes, impresión y bordes. */
export class ScrollAreaBaseAppearanceProperties extends ScrollAreaBaseApi {
  static override properties: PropertyDeclarations = {
    orientation: { type: String, reflect: true },
    height: { type: String },
    maxHeight: { type: String, attribute: 'max-height' },
    width: { type: String },
    maxWidth: { type: String, attribute: 'max-width' },
    overflowX: { type: String, attribute: 'overflow-x' },
    overflowY: { type: String, attribute: 'overflow-y' },
    gutter: { type: String },
    fill: { type: Boolean, reflect: true },
    scrollbar: { type: String },
    scrollbarVisibility: { type: String, attribute: 'scrollbar-visibility' },
    autoHideDelay: { type: Number, attribute: 'auto-hide-delay' },
    variant: { type: String, reflect: true },
    size: { type: String, reflect: true },
    color: { type: String, reflect: true },
    theme: { type: String, reflect: true },
    thickness: { type: Number },
    hoverSize: { type: Number, attribute: 'hover-size' },
    minThumbSize: { type: Number, attribute: 'min-thumb-size' },
    maxThumbSize: { type: Number, attribute: 'max-thumb-size' },
    placementY: { type: String, attribute: 'placement-y', reflect: true },
    placementX: { type: String, attribute: 'placement-x', reflect: true },
    trackClick: { type: String, attribute: 'track-click' },
    pageOverlap: { type: Number, attribute: 'page-overlap' },
    arrows: { type: Boolean },
    arrowStep: { type: Number, attribute: 'arrow-step' },
    arrowRepeatDelay: { type: Number, attribute: 'arrow-repeat-delay' },
    markers: { type: Array },
    corner: { converter: defaultTrue },
    chain: { type: String },
    chainDelay: { type: Number, attribute: 'chain-delay' },
    chainAxis: { type: String, attribute: 'chain-axis' },
    overscroll: { type: String },
    insetTop: { type: Number, attribute: 'inset-top' },
    insetBottom: { type: Number, attribute: 'inset-bottom' },
    insetStart: { type: Number, attribute: 'inset-start' },
    insetEnd: { type: Number, attribute: 'inset-end' },
    printMode: { type: String, attribute: 'print-mode', reflect: true },
    printPreview: { type: Boolean, attribute: 'print-preview', reflect: true },
    forcedColors: { type: Boolean, attribute: 'forced-colors', reflect: true },
    smooth: { type: Boolean },
    duration: { type: Number },
    easing: { type: String },
    respectReducedMotion: {
      converter: defaultTrue,
      attribute: 'respect-reduced-motion',
    },
    anchor: { type: String },
    anchorNode: { attribute: false },
    stickToBottom: { type: Boolean, attribute: 'stick-to-bottom' },
    snap: { type: String },
    snapAlign: { type: String, attribute: 'snap-align' },
    snapStop: { type: String, attribute: 'snap-stop' },
    persistKey: { type: String, attribute: 'persist-key' },
  };

  declare orientation: WarScrollAreaOrientation;

  declare height: string | number | undefined;

  declare maxHeight: string | number | undefined;

  declare width: string | number | undefined;

  declare maxWidth: string | number | undefined;

  declare overflowX: WarScrollAreaOverflow | undefined;

  declare overflowY: WarScrollAreaOverflow | undefined;

  declare gutter: WarScrollAreaGutter;

  declare fill: boolean;

  declare scrollbar: WarScrollAreaScrollbar;

  declare scrollbarVisibility: WarScrollAreaVisibility | undefined;

  declare autoHideDelay: number;

  declare variant: WarScrollAreaVariant | undefined;

  declare size: WarScrollAreaSize | undefined;

  declare color: WarScrollAreaColor;

  declare theme: WarScrollAreaTheme;

  declare thickness: number | undefined;

  declare hoverSize: number | undefined;

  declare minThumbSize: number;

  declare maxThumbSize: number | undefined;

  declare placementY: 'start' | 'end';

  declare placementX: 'top' | 'bottom';

  declare trackClick: WarScrollAreaTrackClick;

  declare pageOverlap: number;

  declare arrows: boolean;

  declare arrowStep: number;

  declare arrowRepeatDelay: number;

  declare markers: WarScrollAreaMarker[] | undefined;

  declare corner: boolean;

  declare chain: WarScrollAreaChain;

  declare chainDelay: number;

  declare chainAxis: 'x' | 'y' | 'both';

  declare overscroll: WarScrollAreaOverscroll;

  declare insetTop: number;

  declare insetBottom: number;

  declare insetStart: number;

  declare insetEnd: number;

  declare printMode: WarScrollAreaPrintMode;

  declare printPreview: boolean;

  declare forcedColors: boolean;

  declare smooth: boolean;

  declare duration: number;

  declare easing: WarScrollAreaEasing;

  declare respectReducedMotion: boolean;

  declare anchor: WarScrollAreaAnchor;

  declare anchorNode: Element | undefined;

  declare stickToBottom: boolean;

  declare snap: WarScrollAreaSnap;

  declare snapAlign: 'start' | 'center' | 'end';

  declare snapStop: 'normal' | 'always';

  declare persistKey: string;

  constructor() {
    super();
    this.orientation = 'vertical';
    this.gutter = 'auto';
    this.fill = false;
    this.scrollbar = 'custom';
    this.autoHideDelay = 800;
    this.color = 'neutral';
    this.theme = 'auto';
    this.minThumbSize = 24;
    this.placementY = 'end';
    this.placementX = 'bottom';
    this.trackClick = 'page';
    this.pageOverlap = 0;
    this.arrows = false;
    this.arrowStep = 40;
    this.arrowRepeatDelay = 300;
    this.corner = true;
    this.chain = 'auto';
    this.chainDelay = 0;
    this.chainAxis = 'both';
    this.overscroll = 'auto';
    this.insetTop = 0;
    this.insetBottom = 0;
    this.insetStart = 0;
    this.insetEnd = 0;
    this.printMode = 'expand';
    this.printPreview = false;
    this.forcedColors = false;
    this.smooth = false;
    this.duration = 0;
    this.easing = 'ease-out';
    this.respectReducedMotion = true;
    this.anchor = 'auto';
    this.stickToBottom = false;
    this.snap = 'none';
    this.snapAlign = 'start';
    this.snapStop = 'normal';
    this.persistKey = '';
  }
}
