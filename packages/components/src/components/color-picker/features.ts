import type { TemplateResult } from 'lit';
import type {
  WarColorPickerAdaptiveRules,
  WarColorPickerDisplayMode,
  WarColorPickerOpenReason,
  WarColorPickerPanel,
  WarColorPickerPosition,
} from './types.js';
import type { WarColorPickerColor } from './color.js';
import type {
  WarColorPickerFormatOptions,
  WarColorPickerParseResult,
  WarColorPickerTextFormat,
} from './formats.js';

/** Internals of the picker that opt-in feature modules may read. */
export interface PickerHost {
  color: Required<WarColorPickerColor>;
  variant: string;
  size: string;
  ringThickness: number;
  triangleRotation: string;
  wheelValueSlider: boolean;
  disabled: boolean;
  readonly: boolean;
  begin(event: PointerEvent, panel: string): void;
  key(event: KeyboardEvent, panel: string): void;
}
export interface DiscFeature {
  render(host: PickerHost): TemplateResult;
  paint(host: PickerHost, canvas: HTMLCanvasElement): void;
  thumbCss(host: PickerHost): string;
  /** Applies a pointer position to the colour; false when the panel is not a disc surface. */
  drag(
    host: PickerHost,
    panel: string,
    nx: number,
    ny: number,
    color: WarColorPickerColor,
  ): boolean;
}
/** Registry filled by the optional feature modules; empty features are simply absent. */
export interface FormatHost extends HTMLElement {
  formatOptions: WarColorPickerFormatOptions;
  inputFormat: WarColorPickerTextFormat;
  format: WarColorPickerTextFormat;
  formats: WarColorPickerTextFormat[] | undefined;
  showFormatSwitcher: boolean;
  formatSwitcherVariant: 'select' | 'cycle' | 'tabs';
  hsvLabel: string;
  alphaOutput: string | undefined;
  showApproximationNotice: boolean | undefined;
  getColor(): Required<WarColorPickerColor>;
  event(name: string, detail: unknown): void;
  requestUpdate(): void;
}
export interface FormatFeature {
  parseValue(host: FormatHost, value: unknown): WarColorPickerColor | undefined;
  /** Non-CSS notice and the optional format switcher rendered beside the text input. */
  extras(host: FormatHost): TemplateResult | undefined;
  /** Called after a committed change. */
  committed(host: FormatHost): void;
  format(
    color: WarColorPickerColor,
    format: WarColorPickerTextFormat,
    options: WarColorPickerFormatOptions,
  ): string;
  parse(
    text: string,
    options: WarColorPickerFormatOptions,
  ): WarColorPickerParseResult | undefined;
}
export interface ResponsiveHost extends HTMLElement {
  responsive: boolean;
  displayMode: WarColorPickerDisplayMode;
  adaptiveRules: WarColorPickerAdaptiveRules | undefined;
  adaptiveBase: WarColorPickerDisplayMode | undefined;
  adaptiveLists: MediaQueryList[];
  resizeObserver: ResizeObserver | undefined;
  resizeFrame: number;
  lastSize: string;
  density: string;
  ownerDocument: Document;
  reevaluate: () => void;
  getBoundingClientRect(): DOMRect;
  event(name: string, detail: unknown): void;
  warn(message: string): void;
  requestUpdate(): void;
}
export interface ResponsiveFeature {
  watchSize(host: ResponsiveHost): void;
  applyAdaptive(host: ResponsiveHost): void;
}
export interface OverlayHost extends HTMLElement {
  isOpen: boolean;
  displayMode: WarColorPickerDisplayMode;
  modalLike: boolean;
  anchorElement: HTMLElement | undefined;
  trigger: string;
  triggerElement: HTMLElement | undefined;
  shadowRoot: ShadowRoot | null;
  ownerDocument: Document;
  size: string;
  matchTriggerWidth: boolean;
  minPanelWidth: number;
  placement: string;
  offset: number;
  flip: boolean;
  shift: boolean;
  portalTarget: string;
  geometry: { x: number; y: number; width: number };
  dismissOnSwipe: boolean;
  swatchPosition: string;
  triggerSlot: ((context: unknown) => unknown) | undefined;
  context: unknown;
  triggerProps: { onKeyDown(event: KeyboardEvent): void };
  textInput(): TemplateResult;
  wireCustomTrigger(): void;
  open: boolean | undefined;
  internalOpen: boolean;
  baseline: WarColorPickerColor | undefined;
  color: Required<WarColorPickerColor>;
  confirming: boolean;
  event(name: string, detail: unknown): void;
  updateComplete: Promise<boolean>;
  returnTarget: HTMLElement | undefined;
  wasOpen: boolean;
  observer: ResizeObserver | undefined;
  focusPanel: string | undefined;
  reposition: () => void;
  cancelLabel: string;
  applyLabel: string;
  currentValue: string;
  format: string;
  onValueChange:
    ((detail: { value: string; format: string }) => void) | undefined;
  inerted: HTMLElement[];
  disabled: boolean;
  panelId: string;
  warn(message: string): void;
  swipeStart: { id: number; y: number } | undefined;
  requestOpen(open: boolean, reason: string): void;
  getBoundingClientRect(): DOMRect;
  requestUpdate(): void;
}
export interface OverlayFeature {
  position(host: OverlayHost): void;
  trapFocus(host: OverlayHost, event: KeyboardEvent): void;
  grab(host: OverlayHost): TemplateResult;
  footer(host: OverlayHost): TemplateResult;
  trigger(host: OverlayHost): TemplateResult;
  apply(host: OverlayHost): void;
  placement(host: OverlayHost): string;
  outside(host: OverlayHost, event: PointerEvent): void;
  escape(host: OverlayHost, event: KeyboardEvent): void;
  triggerElement(host: OverlayHost): HTMLElement | undefined;
  requestOpen(
    host: OverlayHost,
    open: boolean,
    reason: WarColorPickerOpenReason,
  ): void;
  updated(host: OverlayHost, changed: Map<PropertyKey, unknown>): void;
  inert(host: OverlayHost): void;
  inertOff(host: OverlayHost): void;
  wireTrigger(host: OverlayHost): void;
  css: string;
}
export interface LayoutHost {
  panels: WarColorPickerPanel[] | undefined;
  panelOrder: WarColorPickerPanel[];
  size: string;
  showAlpha: boolean;
  currentValue: string;
  variant: string;
  sliderOrientation: string;
  sliderPosition: WarColorPickerPosition;
  warn(message: string): void;
}
export interface LayoutFeature {
  panelList(host: LayoutHost): WarColorPickerPanel[];
  position(host: LayoutHost): WarColorPickerPosition;
  extra(host: LayoutHost, panel: string): TemplateResult | undefined;
}
export interface FieldsHost extends HTMLElement {
  color: Required<WarColorPickerColor>;
  disabled: boolean;
  readonly: boolean;
  showAlpha: boolean;
  panelId: string;
  alphaEnabled: boolean;
  parseAny(
    value: string | WarColorPickerColor,
  ): WarColorPickerColor | undefined;
  formatAs(format: string): string;
  setColor(value: string | WarColorPickerColor): void;
  event(name: string, detail: unknown): void;
  requestUpdate(): void;
}
export interface FieldsFeature {
  render(host: FieldsHost): TemplateResult | undefined;
}
export interface IntelFeature {
  render(host: FieldsHost): TemplateResult | undefined;
  eyedropper(host: FieldsHost): TemplateResult | undefined;
}
export interface SwatchesHost extends FieldsHost {
  currentValue: string;
  updateComplete: Promise<boolean>;
  warn(message: string): void;
}
export interface SwatchesFeature {
  render(host: SwatchesHost): TemplateResult | undefined;
}
export interface SafeFeature {
  hint(host: SwatchesHost): TemplateResult | undefined;
}
export interface GamutFeature {
  render(host: SwatchesHost): TemplateResult | undefined;
}
export interface GradientFeature {
  render(host: SwatchesHost): TemplateResult | undefined;
}
export const features: {
  intel?: IntelFeature;
  safe?: SafeFeature;
  gradient?: GradientFeature;
  gamut?: GamutFeature;
  after: ((host: SwatchesHost) => void)[];
  /** Runs the per-instance teardown registry when the element disconnects. */
  teardown?: (host: object) => void;
  swatches?: SwatchesFeature;
  fields?: FieldsFeature;
  layout?: LayoutFeature;
  overlay?: OverlayFeature;
  disc?: DiscFeature;
  format?: FormatFeature;
  responsive?: ResponsiveFeature;
} = { after: [] };
