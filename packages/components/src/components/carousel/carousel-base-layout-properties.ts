import { defaultTrueConverter } from '../../base/converters.js';
import { type WarCarouselItem, type WarCarouselSlidesPerView, type WarCarouselAlign, type WarCarouselBreakpoint, type WarCarouselEffect, type WarCarouselSpring } from './carousel-model.js';
import { type WarCarouselRenderer, type WarCarouselOrientation } from './carousel-types.js';
import { type PropertyDeclarations } from 'lit';
import { CarouselRenderBase } from './carousel-base-render.js';
import { WarKitElement } from '../../base/war-kit-element.js';

/** Declares the slide data, layout and scrolling properties of the carousel. */
export class CarouselLayoutPropertiesBase extends CarouselRenderBase {
  static override properties = {
    ...WarKitElement.properties,
    items: { type: Array },
    renderItem: { attribute: false },
    slidesPerView: {
      attribute: 'slides-per-view',
      converter: {
        fromAttribute: (value: string | null) =>
          value === 'auto' ? 'auto' : Number(value) || 1,
      },
    },
    gap: { type: Number },
    rows: { type: Number },
    gridFill: { attribute: 'grid-fill' },
    slidesPerGroup: { type: Number, attribute: 'slides-per-group' },
    orientation: { reflect: true },
    align: {},
    centerMode: { type: Boolean, attribute: 'center-mode' },
    breakpoints: { type: Object },
    autoHeight: { type: Boolean, attribute: 'auto-height' },
    edgeFade: { type: Boolean, attribute: 'edge-fade' },
    paddingStart: { type: Number, attribute: 'padding-start' },
    paddingEnd: { type: Number, attribute: 'padding-end' },
    containScroll: { attribute: 'contain-scroll' },
    activeIndex: { type: Number, attribute: 'active-index', reflect: true },
    loop: { type: Boolean },
    edgeResistance: { type: Number, attribute: 'edge-resistance' },
    effect: { reflect: true },
    kenBurns: { type: Boolean, attribute: 'ken-burns' },
    parallax: { type: Boolean },
    mousewheel: { type: Boolean },
    easing: { attribute: false },
    springConfig: { attribute: false },
    draggable: { converter: defaultTrueConverter },
    clickSlideToSelect: { type: Boolean, attribute: 'click-slide-to-select' },
    autoplay: { type: Boolean },
    autoplayDelay: { type: Number, attribute: 'autoplay-delay' },
  };

  declare items: WarCarouselItem[];

  declare renderItem: WarCarouselRenderer | null;

  declare slidesPerView: WarCarouselSlidesPerView;

  declare gap: number;

  declare rows: number;

  declare gridFill: 'row' | 'column';

  declare slidesPerGroup: number;

  declare orientation: WarCarouselOrientation;

  declare align: WarCarouselAlign;

  declare centerMode: boolean;

  declare breakpoints: Record<string, WarCarouselBreakpoint> | null;

  declare autoHeight: boolean;

  declare edgeFade: boolean;

  declare paddingStart: number;

  declare paddingEnd: number;

  declare containScroll: 'trimSnaps' | 'keepSnaps';

  declare activeIndex: number;

  declare loop: boolean;

  declare edgeResistance: number;

  declare effect: WarCarouselEffect;

  declare kenBurns: boolean;

  declare parallax: boolean;

  declare mousewheel: boolean;

  declare easing: string | readonly number[];

  declare springConfig: WarCarouselSpring | null;

  declare draggable: boolean;

  declare clickSlideToSelect: boolean;

  declare autoplay: boolean;

  declare autoplayDelay: number;

  constructor() {
    super();
    this.items = [];
    this.renderItem = null;
    this.slidesPerView = 1;
    this.gap = 16;
    this.rows = 1;
    this.gridFill = 'column';
    this.slidesPerGroup = 1;
    this.orientation = 'horizontal';
    this.align = 'start';
    this.centerMode = false;
    this.breakpoints = null;
    this.autoHeight = false;
    this.edgeFade = false;
    this.paddingStart = 0;
    this.paddingEnd = 0;
    this.containScroll = 'trimSnaps';
    this.activeIndex = 0;
    this.loop = false;
    this.edgeResistance = 0;
    this.effect = 'slide';
    this.kenBurns = false;
    this.parallax = false;
    this.mousewheel = false;
    this.easing = 'native';
    this.springConfig = null;
    this.draggable = true;
    this.clickSlideToSelect = false;
    this.autoplay = false;
    this.autoplayDelay = 4000;
  }
}
