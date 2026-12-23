import { defaultTrueConverter } from '../../base/converters.js';
import { type WarLightboxItem, type WarLightboxTypeRule, type WarLightboxType } from './lightbox-model.js';
import { type WarLightboxTemplate } from './lightbox-types.js';
import { type PropertyDeclarations } from 'lit';
import { LightboxBaseBehavior3 } from './lightbox-base-behavior-3.js';

/** Reactive properties group 1 of the lightbox. */
export class LightboxProperties1 extends LightboxBaseBehavior3 {
  static override properties: PropertyDeclarations = {
    items: { type: Array },
    index: { type: Number, reflect: true },
    opened: { type: Boolean, attribute: 'open', reflect: true },
    trigger: {},
    selector: {},
    backdrop: {},
    backdropOpacity: { type: Number, attribute: 'backdrop-opacity' },
    closeOnBackdrop: {
      attribute: 'close-on-backdrop',
      converter: defaultTrueConverter,
    },
    closeOnEscape: {
      attribute: 'close-on-escape',
      converter: defaultTrueConverter,
    },
    closeOnSwipe: { type: Boolean, attribute: 'close-on-swipe' },
    lockScroll: { attribute: 'lock-scroll', converter: defaultTrueConverter },
    scrollbarCompensation: {
      attribute: 'scrollbar-compensation',
      converter: defaultTrueConverter,
    },
    transition: {},
    duration: { type: Number },
    easing: {},
    zoomFromThumb: { type: Boolean, attribute: 'zoom-from-thumb' },
    history: { type: Boolean },
    hashFormat: { attribute: 'hash-format' },
    modal: { converter: defaultTrueConverter },
    mode: { reflect: true },
    group: {},
    zIndex: { type: Number, attribute: 'z-index' },
    ambient: { type: Boolean },
    ambientBlur: { type: Number, attribute: 'ambient-blur' },
    expanded: { type: Boolean, reflect: true },
    padding: {},
    responsive: { converter: defaultTrueConverter },
    fit: {},
    typeRules: { type: Array },
    templates: { attribute: false },
    fallback: {},
    loop: { type: Boolean },
  };

  declare items: readonly WarLightboxItem[];

  declare index: number;

  declare opened: boolean;

  declare trigger: string;

  declare selector: string;

  declare backdrop: string;

  declare backdropOpacity: number | null;

  declare closeOnBackdrop: boolean;

  declare closeOnEscape: boolean;

  declare closeOnSwipe: boolean;

  declare lockScroll: boolean;

  declare scrollbarCompensation: boolean;

  declare transition: 'fade' | 'slide' | 'zoom' | 'none';

  declare duration: number;

  declare easing: string;

  declare zoomFromThumb: boolean;

  declare history: boolean;

  declare hashFormat: string;

  declare modal: boolean;

  declare mode: 'overlay' | 'dock';

  declare group: string;

  declare zIndex: number | null;

  declare ambient: boolean;

  declare ambientBlur: number;

  declare expanded: boolean;

  declare padding: string;

  declare responsive: boolean;

  declare fit: 'contain' | 'cover' | 'none';

  declare typeRules: readonly WarLightboxTypeRule[] | null;

  declare templates: Partial<
    Record<WarLightboxType, WarLightboxTemplate>
  > | null;

  declare fallback: string;

  declare loop: boolean;

  constructor() {
    super();
    this.items = [];
    this.index = 0;
    this.opened = false;
    this.trigger = this.selector = this.backdrop = '';
    this.backdropOpacity = null;
    this.closeOnBackdrop = this.closeOnEscape = true;
    this.closeOnSwipe = false;
    this.lockScroll = this.scrollbarCompensation = true;
    this.transition = 'fade';
    this.duration = 200;
    this.easing = 'ease';
    this.zoomFromThumb = this.history = false;
    this.hashFormat = 'slide-{index}';
    this.modal = true;
    this.mode = 'overlay';
    this.group = '';
    this.zIndex = null;
    this.ambient = false;
    this.ambientBlur = 40;
    this.expanded = false;
    this.padding = '';
    this.responsive = true;
    this.fit = 'contain';
    this.typeRules = null;
    this.templates = null;
    this.fallback = '';
    this.loop = false;
  }
}
