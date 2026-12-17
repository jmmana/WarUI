import { defaultTrueConverter } from '../../base/converters.js';
import { type WarCarouselIndicator, type WarCarouselArrowPlacement, type WarCarouselArrowVariant, type WarCarouselPagination, type WarCarouselCaptions, type WarCarouselInactive } from './carousel-types.js';
import { type PropertyDeclarations } from 'lit';
import { CarouselLayoutPropertiesBase } from './carousel-base-layout-properties.js';

/** Declares the autoplay, control, pagination and accessibility properties of the carousel. */
export class CarouselControlsPropertiesBase extends CarouselLayoutPropertiesBase {
  static override properties = {
    ...CarouselLayoutPropertiesBase.properties,
    pauseOnHover: {
      attribute: 'pause-on-hover',
      converter: defaultTrueConverter,
    },
    autoplayIndicator: { attribute: 'autoplay-indicator' },
    arrows: { converter: defaultTrueConverter },
    arrowPlacement: { attribute: 'arrow-placement' },
    arrowVariant: { attribute: 'arrow-variant' },
    pagination: {},
    dynamicBullets: { type: Boolean, attribute: 'dynamic-bullets' },
    tabLabels: { type: Array, attribute: 'tab-labels' },
    syncWith: { attribute: 'sync-with' },
    showScrollbar: { type: Boolean, attribute: 'show-scrollbar' },
    draggableScrollbar: { type: Boolean, attribute: 'draggable-scrollbar' },
    hashNavigation: { type: Boolean, attribute: 'hash-navigation' },
    lazyLoadImages: { type: Boolean, attribute: 'lazy-load-images' },
    preloadAdjacent: { type: Number, attribute: 'preload-adjacent' },
    fallbackSrc: { attribute: 'fallback-src' },
    zoomable: { type: Boolean },
    enableLightbox: { type: Boolean, attribute: 'enable-lightbox' },
    lightboxMode: { attribute: 'lightbox-mode' },
    captions: { reflect: false },
    aspectRatio: { attribute: 'aspect-ratio' },
    hideOffscreenSlides: {
      attribute: 'hide-offscreen-slides',
      converter: defaultTrueConverter,
    },
    announceSlides: {
      attribute: 'announce-slides',
      converter: defaultTrueConverter,
    },
    keyboard: { converter: defaultTrueConverter },
    labelledby: {},
    describedby: {},
    skipHref: { attribute: 'skip-href' },
    debug: { type: Boolean },
    inactive: { reflect: true },
    virtualize: { type: Boolean },
    placeholder: { attribute: false },
  };

  declare pauseOnHover: boolean;

  declare autoplayIndicator: WarCarouselIndicator;

  declare arrows: boolean;

  declare arrowPlacement: WarCarouselArrowPlacement;

  declare arrowVariant: WarCarouselArrowVariant;

  declare pagination: WarCarouselPagination;

  declare dynamicBullets: boolean;

  declare tabLabels: string[];

  declare syncWith: string | HTMLElement | null;

  declare showScrollbar: boolean;

  declare draggableScrollbar: boolean;

  declare hashNavigation: boolean;

  declare lazyLoadImages: boolean;

  declare preloadAdjacent: number;

  declare fallbackSrc: string;

  declare zoomable: boolean;

  declare enableLightbox: boolean;

  declare lightboxMode: string;

  declare captions: WarCarouselCaptions;

  declare aspectRatio: string;

  declare hideOffscreenSlides: boolean;

  declare announceSlides: boolean;

  declare keyboard: boolean;

  declare labelledby: string;

  declare describedby: string;

  declare skipHref: string;

  declare debug: boolean;

  declare inactive: WarCarouselInactive;

  declare virtualize: boolean;

  declare placeholder: unknown;

  constructor() {
    super();
    this.pauseOnHover = true;
    this.autoplayIndicator = 'none';
    this.arrows = true;
    this.arrowPlacement = 'overlay';
    this.arrowVariant = 'circle';
    this.pagination = 'bullets';
    this.dynamicBullets = false;
    this.tabLabels = [];
    this.syncWith = null;
    this.showScrollbar = false;
    this.draggableScrollbar = false;
    this.hashNavigation = false;
    this.lazyLoadImages = false;
    this.preloadAdjacent = 1;
    this.fallbackSrc = '';
    this.zoomable = false;
    this.enableLightbox = false;
    this.lightboxMode = '';
    this.captions = 'none';
    this.aspectRatio = '';
    this.hideOffscreenSlides = true;
    this.announceSlides = true;
    this.keyboard = true;
    this.labelledby = '';
    this.describedby = '';
    this.skipHref = '';
    this.debug = false;
    this.inactive = 'none';
    this.virtualize = false;
    this.placeholder = null;
  }
}
