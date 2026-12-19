import { defaultTrueConverter } from '../../base/converters.js';
import { type WarLightboxToolbarItem, type WarLightboxAction, type WarLightboxNumberFormat, type WarLightboxDateFormat } from './lightbox-types.js';
import { type WarLightboxItem } from './lightbox-model.js';
import { type PropertyDeclarations } from 'lit';
import { LightboxProperties2 } from './lightbox-properties-2.js';

/** Reactive properties group 3 of the lightbox. */
export class LightboxProperties3 extends LightboxProperties2 {
  static override properties: PropertyDeclarations = {
    captionPosition: { attribute: 'caption-position' },
    toolbar: { converter: defaultTrueConverter },
    toolbarItems: { type: Array, attribute: 'toolbar-items' },
    autoHide: { type: Boolean, attribute: 'auto-hide' },
    infoPanel: { type: Boolean, attribute: 'info-panel' },
    infoFields: { type: Array, attribute: 'info-fields' },
    indicator: {},
    actions: { type: Array },
    contextMenuItems: { type: Array, attribute: 'context-menu-items' },
    watermark: {},
    watermarkOpacity: { type: Number, attribute: 'watermark-opacity' },
    printLayout: { attribute: 'print-layout' },
    lazy: { converter: defaultTrueConverter },
    crossOrigin: { attribute: 'cross-origin' },
    refreshSource: { attribute: false },
    persistKey: { attribute: 'persist-key' },
    label: {},
    locale: {},
    messages: { type: Object },
    numberFormat: { attribute: false },
    dateFormat: { attribute: false },
    calendar: {},
    timeZone: { attribute: 'time-zone' },
    numberingSystem: { attribute: 'numbering-system' },
    currency: {},
    unit: {},
    unitSystem: { attribute: 'unit-system' },
    collator: { type: Boolean },
    abbreviate: { type: Boolean },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale' },
    bidi: {},
    writingMode: { attribute: 'writing-mode' },
    lineHeight: { type: Number, attribute: 'line-height' },
    announce: { converter: defaultTrueConverter },
    announceLevel: { attribute: 'announce-level' },
  };

  declare captionPosition: 'bottom' | 'overlay' | 'top' | 'hidden';

  declare toolbar: boolean;

  declare toolbarItems: readonly WarLightboxToolbarItem[] | null;

  declare autoHide: boolean;

  declare infoPanel: boolean;

  declare infoFields: readonly string[] | null;

  declare indicator: 'number' | 'dots' | 'bar' | 'none';

  declare actions: readonly WarLightboxAction[] | null;

  declare contextMenuItems: readonly WarLightboxAction[] | null;

  declare watermark: string;

  declare watermarkOpacity: number | null;

  declare printLayout: 'slide' | 'sheet';

  declare lazy: boolean;

  declare crossOrigin: string;

  declare refreshSource: ((item: WarLightboxItem) => Promise<string>) | null;

  declare persistKey: string;

  declare label: string;

  declare locale: string;

  declare messages: Record<string, string> | null;

  declare numberFormat: WarLightboxNumberFormat | null;

  declare dateFormat: WarLightboxDateFormat | null;

  declare calendar: string;

  declare timeZone: string;

  declare numberingSystem: string;

  declare currency: string;

  declare unit: string;

  declare unitSystem: 'metric' | 'imperial';

  declare collator: boolean;

  declare abbreviate: boolean;

  declare pseudoLocale: boolean;

  declare bidi: 'auto' | 'isolate' | 'off';

  declare writingMode: 'horizontal-tb' | 'vertical-rl';

  declare lineHeight: number | null;

  declare announce: boolean;

  declare announceLevel: 'off' | 'minimal' | 'normal' | 'verbose';

  constructor() {
    super();
    this.captionPosition = 'bottom';
    this.toolbar = true;
    this.toolbarItems = null;
    this.autoHide = this.infoPanel = false;
    this.infoFields = null;
    this.indicator = 'number';
    this.actions = this.contextMenuItems = null;
    this.watermark = '';
    this.watermarkOpacity = null;
    this.printLayout = 'slide';
    this.lazy = true;
    this.crossOrigin = '';
    this.refreshSource = null;
    this.persistKey = this.label = this.locale = '';
    this.messages = this.numberFormat = this.dateFormat = null;
    this.calendar = this.timeZone = this.numberingSystem = '';
    this.currency = this.unit = '';
    this.unitSystem = 'metric';
    this.collator = this.abbreviate = this.pseudoLocale = false;
    this.bidi = 'auto';
    this.writingMode = 'horizontal-tb';
    this.lineHeight = null;
    this.announce = true;
    this.announceLevel = 'normal';
  }
}
