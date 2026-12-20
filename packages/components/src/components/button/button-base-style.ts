import type { PropertyDeclarations } from 'lit';
import { createBooleanOrJsonConverter, jsonOrStringConverter, optionalBooleanConverter } from '../../base/converters.js';
import type { WarButtonBreakpointMap, WarButtonCustomSize } from './button-layout.js';
import { ButtonBaseContent } from './button-base-content.js';


const STABLE_WIDTH_CONVERTER = createBooleanOrJsonConverter(['lock']);

/** The style properties of the button. */
export class ButtonBaseStyle extends ButtonBaseContent {
  declare variant:
    | 'solid'
    | 'tonal'
    | 'outlined'
    | 'ghost'
    | 'link'
    | 'elevated'
    | 'gradient'
    | 'primary'
    | 'secondary'
    | 'tertiary'
    | 'danger'
    | undefined;
  declare intent: string | undefined;
  declare customColor: string | undefined;
  declare labelColor: string | undefined;
  declare contrastMode: 'auto' | 'enforce' | 'off';
  declare inverse: boolean | undefined;
  declare dashed: boolean;
  declare block: boolean;
  declare cta: boolean;
  declare attention: boolean;
  declare elevation: number;
  declare gradientFrom: string | undefined;
  declare gradientTo: string | undefined;
  declare gradientAngle: number;
  declare underline: 'always' | 'hover' | 'none';
  declare as: 'button' | 'a' | 'div' | 'span' | undefined;
  declare focusableWhenDisabled: boolean;
  declare intentIcon: boolean;
  declare startIcon: string | undefined;
  declare theme:
    'auto' | 'system' | 'light' | 'dark' | 'high-contrast' | undefined;
  declare colorScheme: 'light' | 'dark' | 'system' | undefined;
  declare forcedColors: boolean;
  declare forcedState:
    'rest' | 'hover' | 'active' | 'focus' | 'disabled' | undefined;
  declare size:
    | 'xs'
    | 'sm'
    | 'md'
    | 'lg'
    | 'xl'
    | WarButtonCustomSize
    | WarButtonBreakpointMap<
        'xs' | 'sm' | 'md' | 'lg' | 'xl' | WarButtonCustomSize
      >
    | undefined;
  declare density:
    | 'compact'
    | 'comfortable'
    | 'spacious'
    | WarButtonBreakpointMap<'compact' | 'comfortable' | 'spacious'>
    | undefined;
  declare shape:
    | 'default'
    | 'square'
    | 'rounded'
    | 'pill'
    | 'circle'
    | WarButtonBreakpointMap<
        'default' | 'square' | 'rounded' | 'pill' | 'circle'
      >
    | undefined;
  declare iconSize: string | number | undefined;
  declare fluid: boolean;
  declare selfAlign: 'stretch' | 'start' | 'center' | 'end' | undefined;
  declare minWidth: string | number | undefined;
  declare maxWidth: string | number | undefined;
  declare overflow:
    | 'visible'
    | 'ellipsis'
    | 'wrap'
    | 'clip'
    | WarButtonBreakpointMap<'visible' | 'ellipsis' | 'wrap' | 'clip'>
    | undefined;
  declare truncateTooltip: boolean;
  declare maxLines: number | undefined;
  declare iconAlign: 'center' | 'top';
  declare textAlign: 'start' | 'center' | 'end' | undefined;
  declare contentAlign:
    | 'start'
    | 'center'
    | 'end'
    | 'space-between'
    | WarButtonBreakpointMap<'start' | 'center' | 'end' | 'space-between'>
    | undefined;
  declare mirrorIconsInRtl: boolean;
  declare responsive: 'viewport' | 'container';
  declare containerName: string | undefined;
  declare hitArea: 'none' | 'aa' | 'aaa' | (string & {}) | number | undefined;
  declare hitAreaPointer: 'coarse' | 'always' | undefined;
  declare stableWidth: boolean | 'lock' | readonly string[] | undefined;
  /** Icon name or glyph placed according to `iconPosition`. */
  declare icon: string | undefined;
  declare iconPosition: 'start' | 'end' | undefined;
  /** Leading icon; wins over the `icon` shorthand. */
  declare iconStart: string | undefined;
  /** Trailing icon; wins over the `icon` shorthand. */
  declare iconEnd: string | undefined;

  static override properties: PropertyDeclarations = {
  variant: { reflect: true },
  intent: { reflect: true },
  customColor: { attribute: 'custom-color', reflect: true },
  labelColor: { attribute: 'label-color', reflect: true },
  contrastMode: { attribute: 'contrast-mode', reflect: true },
  inverse: {
      converter: optionalBooleanConverter,
    },
  dashed: { type: Boolean, reflect: true },
  block: { type: Boolean, reflect: true },
  cta: { type: Boolean, reflect: true },
  attention: { type: Boolean, reflect: true },
  elevation: { type: Number, reflect: true },
  gradientFrom: { attribute: 'gradient-from', reflect: true },
  gradientTo: { attribute: 'gradient-to', reflect: true },
  gradientAngle: { type: Number, attribute: 'gradient-angle', reflect: true },
  underline: { reflect: true },
  as: { reflect: true },
  focusableWhenDisabled: {
      type: Boolean,
      attribute: 'focusable-when-disabled',
      reflect: true,
    },
  intentIcon: { type: Boolean, attribute: 'intent-icon', reflect: true },
  startIcon: { attribute: 'start-icon', reflect: true },
  theme: { reflect: true },
  colorScheme: { attribute: 'color-scheme', reflect: true },
  forcedColors: { type: Boolean, attribute: 'forced-colors', reflect: true },
  forcedState: { attribute: 'forced-state', reflect: true },
  size: {
      reflect: true,
      converter: jsonOrStringConverter,
    },
  density: {
      reflect: true,
      converter: jsonOrStringConverter,
    },
  shape: {
      reflect: true,
      converter: jsonOrStringConverter,
    },
  iconSize: { attribute: 'icon-size', reflect: true },
  fluid: { type: Boolean, reflect: true },
  selfAlign: { attribute: 'self-align', reflect: true },
  minWidth: { attribute: 'min-width', reflect: true },
  maxWidth: { attribute: 'max-width', reflect: true },
  overflow: {
      reflect: true,
      converter: jsonOrStringConverter,
    },
  truncateTooltip: {
      type: Boolean,
      attribute: 'truncate-tooltip',
      reflect: true,
    },
  maxLines: { type: Number, attribute: 'max-lines', reflect: true },
  iconAlign: { attribute: 'icon-align', reflect: true },
  textAlign: { attribute: 'text-align', reflect: true },
  contentAlign: {
      attribute: 'content-align',
      reflect: true,
      converter: jsonOrStringConverter,
    },
  mirrorIconsInRtl: {
      type: Boolean,
      attribute: 'mirror-icons-in-rtl',
      reflect: true,
    },
  responsive: { reflect: true },
  containerName: { attribute: 'container-name', reflect: true },
  hitArea: { attribute: 'hit-area', reflect: true },
  hitAreaPointer: { attribute: 'hit-area-pointer', reflect: true },
  stableWidth: {
      attribute: 'stable-width',
      reflect: true,
      converter: STABLE_WIDTH_CONVERTER,
    },
  icon: { reflect: true },
  iconPosition: { attribute: 'icon-position', reflect: true },
  iconStart: { attribute: 'icon-start', reflect: true },
  iconEnd: { attribute: 'icon-end', reflect: true },
  };

  constructor() {
    super();
    this.contrastMode = 'auto';
    this.dashed = false;
    this.block = false;
    this.cta = false;
    this.attention = false;
    this.elevation = 1;
    this.gradientAngle = 135;
    this.underline = 'always';
    this.focusableWhenDisabled = false;
    this.intentIcon = false;
    this.forcedColors = false;
    this.fluid = false;
    this.truncateTooltip = false;
    this.iconAlign = 'center';
    this.mirrorIconsInRtl = false;
    this.responsive = 'viewport';
  }
}
