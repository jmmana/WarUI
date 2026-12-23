import { defaultTrue } from './gauge-defaults.js';
import type { WarGaugeColor, WarGaugeTheme } from './gauge-types.js';
import type { WarGaugeMessages } from './gauge-messages.js';
import type { PropertyDeclarations } from 'lit';
import { GaugeBaseRender } from './gauge-base-render.js';

/** Form, accessibility, theme, locale and state properties of the gauge. */
export abstract class GaugeBaseAccessProperties extends GaugeBaseRender {
  static override properties: PropertyDeclarations = {
    name: { type: String, reflect: true },

    required: { type: Boolean, reflect: true },

    disabled: { type: Boolean, reflect: true },

    readOnly: { type: Boolean, attribute: 'readonly', reflect: true },

    pauseOffscreen: { type: Boolean, attribute: 'pause-offscreen' },

    pauseWhenHidden: { converter: defaultTrue, attribute: 'pause-when-hidden' },

    ariaValueText: { type: String, attribute: 'aria-value-text' },

    announceThresholds: { type: Boolean, attribute: 'announce-thresholds' },

    announcePoliteness: { type: String, attribute: 'announce-politeness' },

    announceCooldown: { type: Number, attribute: 'announce-cooldown' },

    respectReducedMotion: {
      converter: defaultTrue,
      attribute: 'respect-reduced-motion',
    },

    forcedColors: { type: Boolean, attribute: 'forced-colors', reflect: true },

    describeRanges: { type: Boolean, attribute: 'describe-ranges' },

    tableView: { type: Boolean, attribute: 'table-view', reflect: true },

    tableToggle: { type: Boolean, attribute: 'table-toggle' },

    touchHitSlop: { type: Number, attribute: 'touch-hit-slop' },

    color: { type: String, reflect: true },

    theme: { type: String, reflect: true },

    surface: { type: String, reflect: true },

    fillUrl: { type: String, attribute: 'fill-url' },

    trackUrl: { type: String, attribute: 'track-url' },

    showGridRings: { type: Boolean, attribute: 'show-grid-rings' },

    gridRingCount: { type: Number, attribute: 'grid-ring-count' },

    printPreview: { type: Boolean, attribute: 'print-preview', reflect: true },

    locale: { type: String },

    numberingSystem: { type: String, attribute: 'numbering-system' },

    messages: { type: Object },

    isolateBidi: { converter: defaultTrue, attribute: 'isolate-bidi' },

    showLegend: { type: Boolean, attribute: 'show-legend' },

    legendPosition: { type: String, attribute: 'legend-position' },

    notation: { type: String },

    compactDisplay: { type: String, attribute: 'compact-display' },

    siPrefix: { type: Boolean, attribute: 'si-prefix' },

    ecmaUnit: { type: String, attribute: 'ecma-unit' },

    unitDisplay: { type: String, attribute: 'unit-display' },

    shown: { state: true },

    peak: { state: true },

    tip: { state: true },

    announcement: { state: true },
  };


  declare name: string;

  declare required: boolean;

  declare disabled: boolean;

  declare readOnly: boolean;

  declare pauseOffscreen: boolean;

  declare pauseWhenHidden: boolean;

  declare ariaValueText: string;

  declare announceThresholds: boolean;

  declare announcePoliteness: 'polite' | 'assertive';

  declare announceCooldown: number;

  declare respectReducedMotion: boolean;

  declare forcedColors: boolean;

  declare describeRanges: boolean;

  declare tableView: boolean;

  declare tableToggle: boolean;

  declare touchHitSlop: number;

  declare color: WarGaugeColor;

  declare theme: WarGaugeTheme;

  declare surface: 'transparent' | 'solid' | 'glass';

  declare fillUrl: string;

  declare trackUrl: string;

  declare showGridRings: boolean;

  declare gridRingCount: number;

  declare printPreview: boolean;

  declare locale: string;

  declare numberingSystem: string;

  declare messages: Partial<WarGaugeMessages> | undefined;

  declare isolateBidi: boolean;

  declare showLegend: boolean;

  declare legendPosition: 'top' | 'bottom';

  declare notation: 'standard' | 'compact';

  declare compactDisplay: 'short' | 'long';

  declare siPrefix: boolean;

  declare ecmaUnit: string;

  declare unitDisplay: 'short' | 'narrow' | 'long';

  /** Value currently drawn, which trails `value` while animating. */
  declare private shown: number;

  declare private peak: number | null;

  declare private tip: boolean;

  declare private announcement: string;

  constructor() {
    super();
    this.name = '';
    this.required = false;
    this.disabled = false;
    this.readOnly = false;
    this.pauseOffscreen = false;
    this.pauseWhenHidden = true;
    this.ariaValueText = '';
    this.announceThresholds = false;
    this.announcePoliteness = 'polite';
    this.announceCooldown = 1000;
    this.respectReducedMotion = true;
    this.forcedColors = false;
    this.describeRanges = false;
    this.tableView = false;
    this.tableToggle = false;
    this.touchHitSlop = 0;
    this.color = 'primary';
    this.theme = 'auto';
    this.surface = 'transparent';
    this.fillUrl = '';
    this.trackUrl = '';
    this.showGridRings = false;
    this.gridRingCount = 3;
    this.printPreview = false;
    this.locale = '';
    this.numberingSystem = '';
    this.isolateBidi = true;
    this.showLegend = false;
    this.legendPosition = 'bottom';
    this.notation = 'standard';
    this.compactDisplay = 'short';
    this.siPrefix = false;
    this.ecmaUnit = '';
    this.unitDisplay = 'short';
    this.shown = 0;
    this.peak = null;
    this.tip = false;
    this.announcement = '';
  }

}
