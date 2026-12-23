import { type WarSparklineTheme } from './sparkline-types.js';
import { type WarSparklineMessages } from './sparkline-messages.js';
import { type PropertyDeclarations } from 'lit';
import { SparklineProperties3 } from './sparkline-properties-3.js';

/** Reactive properties group 4 of the sparkline. */
export class SparklineProperties4 extends SparklineProperties3 {
  static override properties: PropertyDeclarations = {
    sonify: { type: Boolean },
    sonifyRange: { type: Array },
    sonifySpeed: { type: Number, attribute: 'sonify-speed' },
    theme: { type: String, reflect: true },
    themeTransition: { type: Boolean, attribute: 'theme-transition' },
    size: { type: String, reflect: true },
    density: { type: String, reflect: true },
    inline: { type: Boolean, reflect: true },
    color: { type: String },
    trendColors: { type: Boolean, attribute: 'trend-colors' },
    trendThreshold: { type: Number, attribute: 'trend-threshold' },
    invertTrend: { type: Boolean, attribute: 'invert-trend' },
    brandColor: { type: String, attribute: 'brand-color' },
    lineJoin: { type: String, attribute: 'line-join' },
    lineCap: { type: String, attribute: 'line-cap' },
    locale: { type: String },
    messages: { type: Object },
    mirrorSeries: {
      attribute: 'mirror-series',
      converter: { fromAttribute: (v: string | null) => v !== 'false' },
    },
    keyDirection: { type: String, attribute: 'key-direction' },
    valueFormat: { attribute: false },
    compact: { type: Boolean, reflect: true },
    unit: { type: String },
    currency: { type: String },
    numberingSystem: { type: String, attribute: 'numbering-system' },
    calendar: { type: String },
    calendarSystem: { type: String, attribute: 'calendar-system' },
    timeZone: { type: String, attribute: 'time-zone' },
    dateFormat: { type: Object },
    showLabels: { type: Boolean, attribute: 'show-labels' },
    startLabel: { type: String, attribute: 'start-label' },
    endLabel: { type: String, attribute: 'end-label' },
    labelDir: { type: String, attribute: 'label-dir' },
    autoDetectDir: { type: Boolean, attribute: 'auto-detect-dir' },
  };

  declare sonify: boolean;

  declare sonifyRange: [number, number];

  declare sonifySpeed: number;

  declare theme: WarSparklineTheme | '';

  declare themeTransition: boolean;

  declare size: string;

  declare density: '' | 'compact' | 'comfortable' | 'spacious';

  declare inline: boolean;

  declare color: string;

  declare trendColors: boolean;

  declare trendThreshold: number;

  declare invertTrend: boolean;

  declare brandColor: string;

  declare lineJoin: 'round' | 'miter' | 'bevel' | '';

  declare lineCap: 'round' | 'butt' | 'square' | '';

  declare locale: string;

  declare messages: Partial<WarSparklineMessages> | undefined;

  declare mirrorSeries: boolean;

  declare keyDirection: 'auto' | 'ltr' | 'rtl';

  declare valueFormat:
    Intl.NumberFormatOptions | ((value: number) => string) | undefined;

  declare compact: boolean;

  declare unit: string;

  declare currency: string;

  declare numberingSystem: string;

  declare calendar: string;

  declare calendarSystem: string;

  declare timeZone: string;

  declare dateFormat: Intl.DateTimeFormatOptions | undefined;

  declare showLabels: boolean;

  declare startLabel: string;

  declare endLabel: string;

  declare labelDir: '' | 'ltr' | 'rtl' | 'auto';

  declare autoDetectDir: boolean;

  constructor() {
    super();
    this.sonify = false;
    this.sonifyRange = [220, 880];
    this.sonifySpeed = 8;
    this.theme = '';
    this.themeTransition = false;
    this.size = '';
    this.density = '';
    this.inline = false;
    this.color = '';
    this.trendColors = false;
    this.trendThreshold = 0;
    this.invertTrend = false;
    this.brandColor = '';
    this.lineJoin = '';
    this.lineCap = '';
    this.locale = '';
    this.mirrorSeries = true;
    this.keyDirection = 'auto';
    this.compact = false;
    this.unit = '';
    this.currency = '';
    this.numberingSystem = '';
    this.calendar = '';
    this.calendarSystem = '';
    this.timeZone = '';
    this.showLabels = false;
    this.startLabel = '';
    this.endLabel = '';
    this.labelDir = '';
    this.autoDetectDir = false;
  }
}
