import { defaultTrue } from './alert-constants.js';
import { type WarAppearance } from '../../base/variants.js';
import { type PropertyDeclarations } from 'lit';
import { AlertRenderBase } from './alert-base-render.js';

/** Declares the severity, content and appearance properties of the alert. */
export class AlertContentPropertiesBase extends AlertRenderBase {
  static override properties: PropertyDeclarations = {
    severity: { type: String },
    inheritSeverity: { type: Boolean, attribute: 'inherit-severity' },
    appearance: { type: String },
    variant: { type: String },
    icon: { type: String },
    iconLabel: { type: String, attribute: 'icon-label' },
    showIcon: { attribute: 'show-icon', converter: defaultTrue },
    density: { type: String },
    accent: { type: Boolean },
    accentPosition: { type: String, attribute: 'accent-position' },
    elevation: { type: Number },
    shadow: { converter: defaultTrue },
    monochrome: { type: Boolean },
    inverse: { type: Boolean },
    politeness: { type: String },
    surface: { type: String },
    gradient: { type: Boolean },
    statusIndicator: { type: Boolean, attribute: 'status-indicator' },
    indicatorTarget: { type: String, attribute: 'indicator-target' },
    indicatorLabel: { type: String, attribute: 'indicator-label' },
    collapsed: { type: Boolean },
    dismissible: { type: Boolean },
    open: { converter: defaultTrue, reflect: true },
    heading: { type: String },
    description: { type: String },
    media: { type: String },
    mediaAlt: { type: String, attribute: 'media-alt' },
    mediaPosition: { type: String, attribute: 'media-position' },
    closable: { type: Boolean },
    closeButton: { attribute: 'close-button', converter: defaultTrue },
    singleLine: { type: Boolean, attribute: 'single-line', reflect: true },
    compact: { type: Boolean },
    maxLines: { type: Number, attribute: 'max-lines' },
    expandable: { type: Boolean },
    expanded: { type: Boolean, reflect: true },
    showMoreLabel: { type: String, attribute: 'show-more-label' },
    showLessLabel: { type: String, attribute: 'show-less-label' },
    timestamp: { type: String },
    meta: { type: String },
    code: { type: Boolean },
  };

  declare severity: string | undefined;

  declare inheritSeverity: boolean;

  declare appearance: WarAppearance | undefined;

  declare variant: WarAppearance | undefined;

  declare icon: string | undefined;

  declare iconLabel: string | undefined;

  declare showIcon: boolean;

  declare density: 'compact' | 'comfortable' | 'spacious';

  declare accent: boolean;

  declare accentPosition: 'start' | 'end' | 'top' | 'bottom';

  declare elevation: number;

  declare shadow: boolean;

  declare monochrome: boolean;

  declare inverse: boolean;

  declare politeness: 'polite' | 'assertive' | 'off' | undefined;

  declare surface: 'flat' | 'gradient' | undefined;

  declare gradient: boolean;

  declare statusIndicator: boolean;

  declare indicatorTarget: string | Element | undefined;

  declare indicatorLabel: string | undefined;

  declare collapsed: boolean;

  declare dismissible: boolean;

  declare open: boolean;

  declare heading: string;

  declare description: string;

  declare media: string;

  declare mediaAlt: string;

  declare mediaPosition: 'start' | 'end' | 'top' | 'bottom';

  declare closable: boolean;

  declare closeButton: boolean;

  declare singleLine: boolean;

  declare compact: boolean;

  declare maxLines: number;

  declare expandable: boolean;

  declare expanded: boolean;

  declare showMoreLabel: string;

  declare showLessLabel: string;

  declare timestamp: string;

  declare meta: string;

  declare code: boolean;

  constructor() {
    super();
    this.inheritSeverity = false;
    this.showIcon = true;
    this.density = 'comfortable';
    this.accent = false;
    this.accentPosition = 'start';
    this.elevation = 0;
    this.shadow = true;
    this.monochrome = false;
    this.inverse = false;
    this.gradient = false;
    this.statusIndicator = false;
    this.collapsed = false;
    this.dismissible = false;
    this.open = true;
    this.heading = '';
    this.description = '';
    this.media = '';
    this.mediaAlt = '';
    this.mediaPosition = 'start';
    this.closable = false;
    this.closeButton = true;
    this.singleLine = false;
    this.compact = false;
    this.maxLines = 0;
    this.expandable = false;
    this.expanded = false;
    this.showMoreLabel = '';
    this.showLessLabel = '';
    this.timestamp = '';
    this.meta = '';
    this.code = false;
  }
}
