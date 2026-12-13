import { html, nothing, type PropertyValues } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import {
  angleHue,
  channels,
  svToTriangle,
  triangleWeights,
  weightsToSv,
  clamp,
  normalize,
  parseColor,
  serializeColor,
  type WarColorPickerColor,
  type WarColorPickerFormat,
  type WarColorPickerValue,
} from './color.js';
import {
  formatColor,
  parseFormatted,
  type WarColorPickerAlphaOutput,
  type WarColorPickerChannelUnit,
  type WarColorPickerFormatOptions,
  type WarColorPickerHexLength,
  type WarColorPickerHueUnit,
  type WarColorPickerPrecision,
  type WarColorPickerRoundingMode,
  type WarColorPickerSyntax,
} from './formats.js';
import { pickerStyles } from './styles.js';
import type {
  WarColorPickerSide,
  WarColorPickerAnchorElement,
  WarColorPickerDisplayMode,
  WarColorPickerCommitMode,
  WarColorPickerAdaptiveRules,
  WarColorPickerAxisLockModifier,
  WarColorPickerPlacement,
  WarColorPickerPortalTarget,
  WarColorPickerSheetHeight,
  WarColorPickerTrigger,
  WarColorPickerSize,
  WarColorPickerVariant,
  WarColorPickerTriangleRotation,
  WarColorPickerOrientation,
  WarColorPickerPosition,
  WarColorPickerPanel,
  WarColorPickerOpenReason,
  WarColorPickerOpenChange,
  WarColorPickerValueEvent,
  WarColorPickerRenderer,
  WarColorPickerPanelSlots,
  WarColorPickerParser,
  WarColorPickerValueCallback,
  WarColorPickerTriggerProps,
  WarColorPickerSlotContext,
} from './types.js';

type Surface =
  WarColorPickerPanel | 'wheel' | 'ring' | 'inner' | 'tri' | 'value';
const panelDefaults: WarColorPickerPanel[] = [
  'area',
  'hue',
  'alpha',
  'preview',
  'inputs',
  'eyedropper',
];
let nextId = 0;
/**
 * Inline or anchored color editor. Values accept HSV objects or parsed strings.
 * @tag war-color-picker
 * @slot trigger - A focusable custom trigger; use trigger="custom".
 * @slot eyedropper - Optional host-provided eyedropper.
 * @fires valueInput - Continuous color preview ({value, format}).
 * @fires valueChange - Committed color ({value, format}).
 * @fires openChange - Open request ({open, reason}).
 * @fires draftChange - Uncommitted color in confirm mode ({value, format}).
 * @fires pickerResize - Responsive size change, at most once per frame ({width, height, density}).
 * @fires displayModeChange - Adaptive rule switch ({previous, next, rule}).
 * @fires invalidInput - Rejected text ({value}).
 */
export class WarColorPicker extends WarElement {
  static override styles = [WarElement.styles, pickerStyles];
  static override properties = {
    value: { attribute: false },
    defaultValue: { attribute: 'default-value' },
    format: {},
    hexLength: { attribute: 'hex-length' },
    hexCase: { attribute: 'hex-case' },
    hexPrefix: { type: Boolean, attribute: 'hex-prefix' },
    rgbSyntax: { attribute: 'rgb-syntax' },
    rgbChannelUnit: { attribute: 'rgb-channel-unit' },
    alphaUnit: { attribute: 'alpha-unit' },
    hueUnit: { attribute: 'hue-unit' },
    hslSyntax: { attribute: 'hsl-syntax' },
    hsvLabel: { attribute: 'hsv-label' },
    alphaOutput: { attribute: 'alpha-output' },
    alphaPrecision: { type: Number, attribute: 'alpha-precision' },
    roundingMode: { attribute: 'rounding-mode' },
    trimTrailingZeros: { type: Boolean, attribute: 'trim-trailing-zeros' },
    oklchLightnessUnit: { attribute: 'oklch-lightness-unit' },
    preferNamedOutput: { type: Boolean, attribute: 'prefer-named-output' },
    allowCurrentColor: { type: Boolean, attribute: 'allow-current-color' },
    namedColorMatch: { attribute: 'named-color-match' },
    precision: { attribute: false },
    currentColorResolver: { attribute: false },
    displayMode: { attribute: 'display-mode' },
    variant: {},
    showAlpha: { type: Boolean, attribute: 'show-alpha' },
    alphaStep: { type: Number, attribute: 'alpha-step' },
    disabled: { type: Boolean, reflect: true },
    readonly: { type: Boolean, reflect: true },
    trigger: {},
    open: { type: Boolean },
    defaultOpen: { type: Boolean, attribute: 'default-open' },
    closeOnSelect: { type: Boolean, attribute: 'close-on-select' },
    inputFormat: { attribute: 'input-format' },
    openOnFocus: { type: Boolean, attribute: 'open-on-focus' },
    parseInput: { attribute: false },
    triggerSlot: { attribute: false },
    anchorElement: { attribute: false },
    swatchPosition: { attribute: 'swatch-position' },
    size: { reflect: true },
    panels: { attribute: false },
    panelSlots: { attribute: false },
    panelOrder: { attribute: false },
    sliderOrientation: { attribute: 'slider-orientation' },
    sliderPosition: { attribute: 'slider-position' },
    matchTriggerWidth: { type: Boolean, attribute: 'match-trigger-width' },
    minPanelWidth: { type: Number, attribute: 'min-panel-width' },
    onValueChange: { attribute: false },
    commitMode: { attribute: 'commit-mode' },
    wheelValueSlider: { type: Boolean, attribute: 'wheel-value-slider' },
    triangleRotation: { attribute: 'triangle-rotation' },
    ringThickness: { type: Number, attribute: 'ring-thickness' },
    keyboardStep: { type: Number, attribute: 'keyboard-step' },
    largeStep: { type: Number, attribute: 'large-step' },
    axisLockModifier: { attribute: 'axis-lock-modifier' },
    responsive: { type: Boolean, reflect: true },
    minSize: { type: Number, attribute: 'min-size' },
    maxSize: { type: Number, attribute: 'max-size' },
    aspectRatio: { attribute: 'aspect-ratio' },
    adaptiveRules: { attribute: false },
    placement: {},
    offset: { type: Number },
    flip: { type: Boolean },
    shift: { type: Boolean },
    portalTarget: { attribute: 'portal-target' },
    sheetHeight: { attribute: 'sheet-height' },
    dismissOnSwipe: { type: Boolean, attribute: 'dismiss-on-swipe' },
    applyLabel: { attribute: 'apply-label' },
    cancelLabel: { attribute: 'cancel-label' },
  };
  declare value: WarColorPickerValue | undefined;
  declare defaultValue: WarColorPickerValue;
  declare format: WarColorPickerFormat;
  declare hexLength: WarColorPickerHexLength;
  declare hexCase: 'lower' | 'upper';
  declare hexPrefix: boolean;
  declare rgbSyntax: WarColorPickerSyntax;
  declare rgbChannelUnit: WarColorPickerChannelUnit;
  declare alphaUnit: WarColorPickerChannelUnit;
  declare hueUnit: WarColorPickerHueUnit;
  declare hslSyntax: WarColorPickerSyntax;
  declare hsvLabel: 'HSV' | 'HSB';
  declare alphaOutput: WarColorPickerAlphaOutput;
  declare alphaPrecision: number;
  declare precision: WarColorPickerPrecision | undefined;
  declare roundingMode: WarColorPickerRoundingMode;
  declare trimTrailingZeros: boolean;
  declare oklchLightnessUnit: WarColorPickerChannelUnit;
  declare preferNamedOutput: boolean;
  declare allowCurrentColor: boolean;
  declare currentColorResolver: WarColorPickerFormatOptions['currentColorResolver'];
  declare namedColorMatch: 'exact' | 'off';
  declare displayMode: WarColorPickerDisplayMode;
  declare variant: WarColorPickerVariant;
  declare showAlpha: boolean;
  declare alphaStep: number;
  declare disabled: boolean;
  declare readonly: boolean;
  declare trigger: WarColorPickerTrigger;
  declare open: boolean | undefined;
  declare defaultOpen: boolean;
  declare closeOnSelect: boolean;
  declare inputFormat: WarColorPickerFormat;
  declare openOnFocus: boolean;
  declare parseInput: WarColorPickerParser | undefined;
  declare triggerSlot: WarColorPickerRenderer | undefined;
  declare anchorElement: WarColorPickerAnchorElement | undefined;
  declare swatchPosition: WarColorPickerPosition;
  declare size: WarColorPickerSize;
  declare panels: readonly WarColorPickerPanel[] | undefined;
  declare panelSlots: WarColorPickerPanelSlots;
  declare panelOrder: readonly WarColorPickerPanel[];
  declare sliderOrientation: WarColorPickerOrientation;
  declare sliderPosition: WarColorPickerPosition;
  declare matchTriggerWidth: boolean;
  declare minPanelWidth: number;
  declare onValueChange: WarColorPickerValueCallback | undefined;
  declare commitMode: WarColorPickerCommitMode;
  declare wheelValueSlider: boolean;
  declare triangleRotation: WarColorPickerTriangleRotation;
  declare ringThickness: number;
  declare keyboardStep: number;
  declare largeStep: number;
  declare axisLockModifier: WarColorPickerAxisLockModifier;
  declare responsive: boolean;
  declare minSize: number;
  declare maxSize: number;
  declare aspectRatio: string;
  private density: 'default' | 'compact' = 'default';
  private resizeObserver: ResizeObserver | undefined;
  private resizeFrame = 0;
  private lastSize = '';
  declare adaptiveRules: WarColorPickerAdaptiveRules | undefined;
  private adaptiveBase: WarColorPickerDisplayMode | undefined;
  private adaptiveLists: MediaQueryList[] = [];
  declare placement: WarColorPickerPlacement;
  declare offset: number;
  declare flip: boolean;
  declare shift: boolean;
  declare portalTarget: WarColorPickerPortalTarget;
  declare sheetHeight: WarColorPickerSheetHeight;
  declare dismissOnSwipe: boolean;
  declare applyLabel: string;
  declare cancelLabel: string;
  private baseline: WarColorPickerColor | undefined;
  private inerted: HTMLElement[] = [];
  private color = normalize({ h: 215, s: 76, v: 96 });
  private internalOpen = false;
  private wasOpen = false;
  private initialized = false;
  private invalid = false;
  private draft: string | undefined;
  private gesture:
    | {
        start: WarColorPickerColor;
        panel: Surface;
        target: HTMLElement;
        pointerId: number;
        x: number;
        y: number;
        lock?: 'x' | 'y';
      }
    | undefined;
  private readonly panelId = `war-color-picker-panel-${++nextId}`;
  private geometry = { x: 0, y: 0, width: 240 };
  private observer: ResizeObserver | undefined;
  private returnTarget: HTMLElement | undefined;
  private warnings = new Set<string>();
  private focusPanel: WarColorPickerPanel | undefined;

  constructor() {
    super();
    this.defaultValue = { h: 215, s: 76, v: 96 };
    this.format = 'hex';
    this.hexLength = 'long';
    this.hexCase = 'lower';
    this.hexPrefix = true;
    this.rgbSyntax = 'legacy';
    this.rgbChannelUnit = 'number';
    this.alphaUnit = 'number';
    this.hueUnit = 'none';
    this.hslSyntax = 'legacy';
    this.hsvLabel = 'HSV';
    this.alphaOutput = 'auto';
    this.alphaPrecision = 3;
    this.roundingMode = 'half-up';
    this.trimTrailingZeros = true;
    this.oklchLightnessUnit = 'percent';
    this.preferNamedOutput = false;
    this.allowCurrentColor = false;
    this.namedColorMatch = 'exact';
    this.displayMode = 'inline';
    this.variant = 'square';
    this.showAlpha = false;
    this.alphaStep = 0.01;
    this.disabled = false;
    this.readonly = false;
    this.trigger = 'swatch';
    this.defaultOpen = false;
    this.closeOnSelect = false;
    this.inputFormat = 'hex';
    this.openOnFocus = false;
    this.swatchPosition = 'start';
    this.size = 'default';
    this.panelSlots = {};
    this.panelOrder = [];
    this.sliderOrientation = 'horizontal';
    this.sliderPosition = 'bottom';
    this.matchTriggerWidth = true;
    this.minPanelWidth = 200;
    this.commitMode = 'live';
    this.wheelValueSlider = true;
    this.triangleRotation = 'follow';
    this.ringThickness = 28;
    this.keyboardStep = 1;
    this.largeStep = 10;
    this.axisLockModifier = 'Shift';
    this.responsive = false;
    this.minSize = 120;
    this.maxSize = 0;
    this.aspectRatio = '3:2';
    this.placement = 'bottom-start';
    this.offset = 0;
    this.flip = true;
    this.shift = true;
    this.portalTarget = 'viewport';
    this.sheetHeight = 'auto';
    this.dismissOnSwipe = true;
    this.applyLabel = 'Apply';
    this.cancelLabel = 'Cancel';
  }
  private get ratio(): number {
    const [w, h] = this.aspectRatio.split(':').map(Number);
    return w && h && w > 0 && h > 0 ? w / h : 1.5;
  }
  private watchSize(): void {
    if (!this.responsive || typeof ResizeObserver === 'undefined') {
      this.resizeObserver?.disconnect();
      this.resizeObserver = undefined;
      return;
    }
    if (this.resizeObserver) return;
    this.resizeObserver = new ResizeObserver(() => {
      if (this.resizeFrame) return;
      this.resizeFrame = (
        this.ownerDocument.defaultView ?? window
      ).requestAnimationFrame(() => {
        this.resizeFrame = 0;
        const rect = this.getBoundingClientRect();
        const density =
          rect.width > 0 && rect.width < 200 ? 'compact' : 'default';
        const key = `${Math.round(rect.width)}x${Math.round(rect.height)}`;
        if (density !== this.density) {
          this.density = density;
          this.requestUpdate();
        }
        if (key === this.lastSize) return;
        this.lastSize = key;
        this.event('pickerResize', {
          width: rect.width,
          height: rect.height,
          density,
        });
      });
    });
    this.resizeObserver.observe(this);
  }
  private readonly modes: readonly string[] = [
    'inline',
    'popover',
    'dropdown',
    'modal',
    'bottom-sheet',
  ];
  private applyAdaptive(): void {
    for (const list of this.adaptiveLists)
      list.removeEventListener('change', this.reevaluate);
    this.adaptiveLists = [];
    const rules = this.adaptiveRules;
    if (!rules) {
      if (this.adaptiveBase) this.displayMode = this.adaptiveBase;
      this.adaptiveBase = undefined;
      return;
    }
    this.adaptiveBase ??= this.displayMode;
    const entries = Object.entries(rules);
    const valid =
      entries.length > 0 &&
      entries.every(([, mode]) => this.modes.includes(mode));
    if (!valid) {
      this.warn('Invalid adaptiveRules; using the default display mode.');
      this.setMode(this.adaptiveBase, 'default');
      return;
    }
    const win = this.ownerDocument.defaultView;
    let next = rules['default'] ?? this.adaptiveBase;
    let rule = 'default';
    for (const [query, mode] of entries) {
      if (query === 'default') continue;
      const list = win?.matchMedia?.(
        query.startsWith('(') ? query : `(${query})`,
      );
      if (!list) continue;
      list.addEventListener('change', this.reevaluate);
      this.adaptiveLists.push(list);
      if (rule === 'default' && list.matches) {
        next = mode;
        rule = query;
      }
    }
    this.setMode(next, rule);
  }
  private readonly reevaluate = () => this.applyAdaptive();
  private setMode(next: WarColorPickerDisplayMode, rule: string): void {
    if (next === this.displayMode) return;
    const previous = this.displayMode;
    this.displayMode = next;
    this.event('displayModeChange', { previous, next, rule });
    this.requestUpdate();
  }
  private get modalLike(): boolean {
    return this.displayMode === 'modal' || this.displayMode === 'bottom-sheet';
  }
  private get confirming(): boolean {
    return this.modalLike && this.commitMode === 'confirm' && this.isOpen;
  }

  get currentValue(): string {
    return this.formatAs(this.format);
  }
  /** Full-precision internal colour (HSV with unit alpha); never rounded. */
  getColor(): Required<WarColorPickerColor> {
    return normalize(this.color);
  }
  /** Formatting options assembled from the public properties. */
  private get formatOptions(): WarColorPickerFormatOptions {
    return {
      hexLength: this.hexLength,
      hexCase: this.hexCase,
      hexPrefix: this.hexPrefix,
      rgbSyntax: this.rgbSyntax,
      rgbChannelUnit: this.rgbChannelUnit,
      alphaUnit: this.alphaUnit,
      hueUnit: this.hueUnit,
      hslSyntax: this.hslSyntax,
      hsvLabel: this.hsvLabel,
      alphaOutput: this.alphaOutput,
      alphaPrecision: this.alphaPrecision,
      precision: this.precision,
      roundingMode: this.roundingMode,
      trimTrailingZeros: this.trimTrailingZeros,
      oklchLightnessUnit: this.oklchLightnessUnit,
      preferNamedOutput: this.preferNamedOutput,
      allowCurrentColor: this.allowCurrentColor,
      currentColorResolver: this.currentColorResolver,
      namedColorMatch: this.namedColorMatch,
    };
  }
  private parseAny(
    value: WarColorPickerValue,
  ): WarColorPickerColor | undefined {
    return typeof value === 'string'
      ? parseFormatted(value, this.formatOptions)?.color
      : parseColor(value);
  }
  private formatAs(format: WarColorPickerFormat): string {
    return formatColor(
      this.color,
      this.preferNamedOutput && format === 'hex' ? 'name' : format,
      this.formatOptions,
    );
  }
  get isOpen(): boolean {
    return !this.disabled && (this.open ?? this.internalOpen);
  }
  get triggerProps(): WarColorPickerTriggerProps {
    return {
      'aria-haspopup': 'dialog',
      'aria-expanded': this.isOpen ? 'true' : 'false',
      'aria-controls': this.panelId,
      onClick: () => this.requestOpen(!this.isOpen, 'trigger'),
      onKeyDown: (event: KeyboardEvent) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          this.requestOpen(!this.isOpen, 'trigger');
        }
      },
    };
  }
  show(): void {
    this.requestOpen(true, 'programmatic');
  }
  hide(): void {
    this.requestOpen(false, 'programmatic');
  }
  toggle(): void {
    this.requestOpen(!this.isOpen, 'programmatic');
  }
  private warn(message: string): void {
    if (this.warnings.has(message)) return;
    this.warnings.add(message);
    console.warn(`WarColorPicker: ${message}`);
  }
  private get panelList(): WarColorPickerPanel[] {
    let list = this.panels
      ? [...this.panels]
      : this.size === 'expanded'
        ? ([
            'area',
            'hue',
            ...(this.showAlpha ? ['alpha'] : []),
            'preview',
            'inputs',
          ] as WarColorPickerPanel[])
        : ([
            'area',
            'hue',
            ...(this.showAlpha ? ['alpha'] : []),
          ] as WarColorPickerPanel[]);
    if (list.length === 0) {
      this.warn('Empty panels fall back to area and hue.');
      list = ['area', 'hue'];
    }
    if (this.variant !== 'square') list = list.filter((p) => p !== 'hue');
    const known = list.filter((p) => {
      if (panelDefaults.includes(p)) return true;
      this.warn(`Unknown panel: ${String(p)}`);
      return false;
    });
    if (new Set(known).size !== known.length)
      this.warn('Duplicate panels are ignored.');
    const ordered = [...new Set([...this.panelOrder, ...panelDefaults])].filter(
      (p) => known.includes(p),
    );
    // Position changes DOM order as well as layout; an explicit order takes precedence.
    if (
      !this.panelOrder.length &&
      (this.position === 'top' || this.position === 'start')
    ) {
      return [
        ...ordered.filter((p) => p === 'hue' || p === 'alpha'),
        ...ordered.filter((p) => p !== 'hue' && p !== 'alpha'),
      ];
    }
    return ordered;
  }
  private get alphaEnabled(): boolean {
    return this.showAlpha || !!this.panels?.includes('alpha');
  }
  private get position(): WarColorPickerPosition {
    const vertical = this.sliderOrientation === 'vertical';
    if (
      vertical
        ? this.sliderPosition === 'bottom' || this.sliderPosition === 'top'
        : this.sliderPosition === 'start' || this.sliderPosition === 'end'
    ) {
      this.warn('Incompatible slider position normalized for orientation.');
      return vertical ? 'end' : 'bottom';
    }
    return this.sliderPosition;
  }
  private event<T>(name: string, detail: T): void {
    this.dispatchEvent(
      new CustomEvent(name, { detail, bubbles: true, composed: true }),
    );
    this.emit(
      name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`),
      detail,
    );
  }
  protected override willUpdate(changed: PropertyValues<this>): void {
    this.focusPanel = (
      this.shadowRoot?.activeElement?.closest(
        '[data-panel]',
      ) as HTMLElement | null
    )?.dataset.panel as WarColorPickerPanel | undefined;
    if (
      changed.has('adaptiveRules') &&
      (this.adaptiveRules || this.adaptiveBase)
    )
      this.applyAdaptive();
    if (!this.initialized || changed.has('value')) {
      const parsed = this.parseAny(this.value ?? this.defaultValue);
      if (parsed) {
        if (!this.alphaEnabled && (parsed.a ?? 1) < 1)
          this.warn('Incoming opacity is ignored while alpha is disabled.');
        this.color = normalize({
          ...parsed,
          a: this.alphaEnabled ? (parsed.a ?? 1) : 1,
        });
      }
    }
    if (!this.initialized) {
      this.internalOpen = this.defaultOpen;
      this.initialized = true;
    }
    if (this.disabled || this.readonly) this.cancelGesture();
    if (this.disabled && (this.open ?? this.internalOpen)) {
      this.internalOpen = false;
      this.event<WarColorPickerOpenChange>('openChange', {
        open: false,
        reason: 'programmatic',
      });
    }
    if (changed.has('showAlpha') && !this.alphaEnabled && this.color.a < 1) {
      const before = this.color;
      this.color = { ...this.color, a: 1 };
      if (!this.disabled && !this.readonly) this.commit(before);
    }
  }
  protected override updated(changed: PropertyValues<this>): void {
    this.paint();
    this.watchSize();
    this.syncInert();
    this.syncInput();
    this.wireCustomTrigger();
    if (this.isOpen !== this.wasOpen && this.displayMode !== 'inline') {
      if (this.isOpen) {
        this.returnTarget = this.triggerElement;
        this.shadowRoot
          ?.querySelector<HTMLElement>('.panel [tabindex="0"], .panel input')
          ?.focus();
      } else if (
        changed.has('open') &&
        this.ownerDocument.activeElement === this
      ) {
        this.returnTarget?.focus();
      }
      this.wasOpen = this.isOpen;
    }
    if (
      this.focusPanel &&
      (changed.has('panelOrder') || changed.has('sliderPosition'))
    ) {
      this.shadowRoot
        ?.querySelector<HTMLElement>(
          `[data-panel="${this.focusPanel}"] [tabindex], [data-panel="${this.focusPanel}"] input`,
        )
        ?.focus();
    }
    if (this.isOpen && this.displayMode !== 'inline') {
      this.positionOverlay();
      if (changed.has('open') || changed.has('defaultOpen') || !this.observer)
        this.watchAnchor();
    } else {
      this.observer?.disconnect();
      this.observer = undefined;
    }
  }
  override connectedCallback(): void {
    super.connectedCallback();
    this.ownerDocument.addEventListener('pointerdown', this.outside, true);
    this.ownerDocument.addEventListener('keydown', this.escape);
    this.ownerDocument.addEventListener('scroll', this.reposition, true);
    this.ownerDocument.defaultView?.addEventListener('resize', this.reposition);
    this.ownerDocument.addEventListener('pointermove', this.move);
    this.ownerDocument.addEventListener('pointerup', this.release);
    this.ownerDocument.addEventListener('pointercancel', this.cancel);
  }
  override disconnectedCallback(): void {
    this.ownerDocument.removeEventListener('pointerdown', this.outside, true);
    this.ownerDocument.removeEventListener('keydown', this.escape);
    this.ownerDocument.removeEventListener('scroll', this.reposition, true);
    this.ownerDocument.defaultView?.removeEventListener(
      'resize',
      this.reposition,
    );
    this.ownerDocument.removeEventListener('pointermove', this.move);
    this.ownerDocument.removeEventListener('pointerup', this.release);
    this.ownerDocument.removeEventListener('pointercancel', this.cancel);
    this.observer?.disconnect();
    this.cancelGesture();
    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;
    for (const list of this.adaptiveLists)
      list.removeEventListener('change', this.reevaluate);
    this.adaptiveLists = [];
    this.syncInertOff();
    super.disconnectedCallback();
  }
  private readonly outside = (event: PointerEvent) => {
    if (this.isOpen && !event.composedPath().includes(this))
      this.requestOpen(false, 'outside');
  };
  private readonly escape = (event: KeyboardEvent) => {
    if (
      event.key === 'Escape' &&
      this.isOpen &&
      event.composedPath().includes(this)
    ) {
      event.preventDefault();
      this.requestOpen(false, 'escape');
    }
  };
  private get triggerElement(): HTMLElement | undefined {
    if (this.trigger === 'custom')
      return (
        this.shadowRoot?.querySelector<HTMLElement>(
          '.custom button, .custom [tabindex], .custom a[href]',
        ) ??
        this.querySelector<HTMLElement>('[slot="trigger"]') ??
        undefined
      );
    return (
      this.shadowRoot?.querySelector<HTMLElement>('.trigger .swatch') ??
      undefined
    );
  }
  private requestOpen(open: boolean, reason: WarColorPickerOpenReason): void {
    if (this.disabled || this.displayMode === 'inline' || open === this.isOpen)
      return;
    if (open && this.trigger === 'custom' && !this.triggerElement) {
      this.warn('Custom trigger must render a focusable control.');
      return;
    }
    if (open) {
      this.returnTarget = this.triggerElement;
      this.baseline = { ...this.color };
    } else if (this.confirming && reason !== 'select' && this.baseline) {
      this.color = normalize(this.baseline);
    }
    if (this.open === undefined) this.internalOpen = open;
    this.event<WarColorPickerOpenChange>('openChange', { open, reason });
    this.requestUpdate();
    void this.updateComplete.then(() => {
      if (open && this.isOpen)
        this.shadowRoot
          ?.querySelector<HTMLElement>('.panel [tabindex="0"], .panel input')
          ?.focus();
      else if (!this.isOpen && reason !== 'outside') this.returnTarget?.focus();
      else if (!this.isOpen) {
        // Outside pointer focus is assigned after pointerdown; wait for its default action.
        setTimeout(() => {
          const active = this.ownerDocument.activeElement;
          if (active === this.ownerDocument.body || active === this || !active)
            this.returnTarget?.focus();
        }, 0);
      }
    });
  }
  private swipeStart: { id: number; y: number } | undefined;
  private handle() {
    return html`<div
      class="grab"
      data-grab
      @pointerdown=${(event: PointerEvent) => {
        if (this.dismissOnSwipe)
          this.swipeStart = { id: event.pointerId, y: event.clientY };
      }}
      @pointerup=${(event: PointerEvent) => {
        const start = this.swipeStart;
        this.swipeStart = undefined;
        if (start && event.clientY - start.y > 40)
          this.requestOpen(false, 'escape');
      }}
      @pointercancel=${() => {
        this.swipeStart = undefined;
      }}
    >
      <button
        type="button"
        data-action="close"
        aria-label="Close color picker"
        @click=${() => this.requestOpen(false, 'escape')}
      ></button>
    </div>`;
  }
  private apply(): void {
    const before = this.baseline;
    const changed =
      !!before &&
      serializeColor(before, 'hsv') !== serializeColor(this.color, 'hsv');
    const detail = { value: this.currentValue, format: this.format };
    const wasConfirming = this.confirming;
    this.requestOpen(false, 'select');
    if (wasConfirming && changed) {
      this.event<WarColorPickerValueEvent>('valueChange', detail);
      this.onValueChange?.(detail);
    }
  }
  private trapFocus(event: KeyboardEvent): void {
    if (event.key !== 'Tab' || !this.modalLike) return;
    const items = [
      ...(this.shadowRoot?.querySelectorAll<HTMLElement>(
        '.overlay [tabindex="0"], .overlay input, .overlay button',
      ) ?? []),
    ].filter((n) => !n.hasAttribute('disabled'));
    if (!items.length) return;
    const active = this.shadowRoot?.activeElement as HTMLElement | null;
    const first = items[0]!,
      last = items[items.length - 1]!;
    if (event.shiftKey && (active === first || !active)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }
  private syncInertOff(): void {
    for (const child of this.inerted) child.removeAttribute('inert');
    this.inerted = [];
  }
  private syncInert(): void {
    const body = this.ownerDocument.body;
    if (this.modalLike && this.isOpen) {
      if (this.inerted.length) return;
      for (const child of Array.from(body.children) as HTMLElement[]) {
        if (child.contains(this) || child.hasAttribute('inert')) continue;
        child.setAttribute('inert', '');
        this.inerted.push(child);
      }
    } else {
      for (const child of this.inerted) child.removeAttribute('inert');
      this.inerted = [];
    }
  }
  private wireCustomTrigger(): void {
    if (this.trigger !== 'custom' || this.displayMode === 'inline') return;
    const target = this.triggerElement;
    if (!target || target.tabIndex < 0)
      this.warn('Custom trigger must render a focusable control.');
    if (!target && this.isOpen) {
      this.requestOpen(false, 'programmatic');
      return;
    }
    if (!target) return;
    target.setAttribute('aria-haspopup', 'dialog');
    target.setAttribute('aria-expanded', String(this.isOpen));
    target.setAttribute('aria-controls', this.panelId);
    target.setAttribute('aria-disabled', String(this.disabled));
    if (this.disabled) {
      if (!target.hasAttribute('data-war-tabindex'))
        target.setAttribute('data-war-tabindex', String(target.tabIndex));
      target.tabIndex = -1;
    } else if (target.hasAttribute('data-war-tabindex')) {
      target.tabIndex = Number(target.getAttribute('data-war-tabindex'));
      target.removeAttribute('data-war-tabindex');
    }
  }
  private readonly reposition = () => this.positionOverlay();
  private watchAnchor(): void {
    this.observer?.disconnect();
    const anchor =
      this.anchorElement ??
      this.shadowRoot?.querySelector<HTMLElement>('.trigger');
    if (anchor && typeof ResizeObserver !== 'undefined') {
      this.observer = new ResizeObserver(this.reposition);
      this.observer.observe(anchor);
    }
  }
  private positionOverlay(): void {
    if (!this.isOpen || this.displayMode === 'inline' || this.modalLike) return;
    const anchor =
      this.anchorElement ??
      (this.trigger === 'custom'
        ? this.triggerElement
        : this.shadowRoot?.querySelector<HTMLElement>('.trigger'));
    const panel = this.shadowRoot?.querySelector<HTMLElement>('.overlay');
    if (!anchor || !panel) return;
    const rect = anchor.getBoundingClientRect(),
      size = panel.getBoundingClientRect();
    const viewport = this.ownerDocument.defaultView;
    const vw = viewport?.innerWidth ?? 1024,
      vh = viewport?.innerHeight ?? 768;
    const width =
      this.displayMode === 'dropdown' && this.matchTriggerWidth
        ? Math.max(this.minPanelWidth, rect.width)
        : Math.max(
            this.minPanelWidth,
            this.size === 'compact'
              ? 180
              : this.size === 'expanded'
                ? 320
                : 240,
          );
    const height = size.height;
    const rtl = viewport?.getComputedStyle(this).direction === 'rtl';
    const [rawSide, align = 'center'] = this.placement.split('-') as [
      WarColorPickerSide,
      string?,
    ];
    const fits = (side: WarColorPickerSide): boolean =>
      side === 'bottom'
        ? rect.bottom + this.offset + height <= vh
        : side === 'top'
          ? rect.top - this.offset - height >= 0
          : side === 'start'
            ? rtl
              ? rect.right + this.offset + width <= vw
              : rect.left - this.offset - width >= 0
            : rtl
              ? rect.left - this.offset - width >= 0
              : rect.right + this.offset + width <= vw;
    const opposite = {
      top: 'bottom',
      bottom: 'top',
      start: 'end',
      end: 'start',
    } as const;
    const side =
      this.flip && !fits(rawSide) && fits(opposite[rawSide])
        ? opposite[rawSide]
        : rawSide;
    const vertical = side === 'top' || side === 'bottom';
    const left =
      side === 'bottom' || side === 'top'
        ? align === 'start'
          ? rtl
            ? rect.right - width
            : rect.left
          : align === 'end'
            ? rtl
              ? rect.left
              : rect.right - width
            : rect.left + rect.width / 2 - width / 2
        : (side === 'start') !== rtl
          ? rect.left - this.offset - width
          : rect.right + this.offset;
    const top = vertical
      ? side === 'bottom'
        ? rect.bottom + this.offset
        : rect.top - this.offset - height
      : align === 'start'
        ? rect.top
        : align === 'end'
          ? rect.bottom - height
          : rect.top + rect.height / 2 - height / 2;
    let x = left,
      y = top;
    if (this.shift) {
      x = Math.max(8, Math.min(x, vw - width - 8));
      y = Math.max(8, Math.min(y, vh - height - 8));
    }
    const inline = this.portalTarget === 'inline';
    const origin = inline ? this.getBoundingClientRect() : { left: 0, top: 0 };
    const geometry = { x: x - origin.left, y: y - origin.top, width };
    panel.dataset.placement = side;
    panel.dataset.portal = this.portalTarget;
    if (JSON.stringify(geometry) !== JSON.stringify(this.geometry)) {
      this.geometry = geometry;
      this.requestUpdate();
    }
  }
  private input(color: WarColorPickerColor): void {
    this.draft = undefined;
    this.invalid = false;
    this.color = normalize({
      ...color,
      a: this.alphaEnabled ? (color.a ?? 1) : 1,
    });
    this.event<WarColorPickerValueEvent>('valueInput', {
      value: this.currentValue,
      format: this.format,
    });
    this.requestUpdate();
  }
  private commit(before: WarColorPickerColor): void {
    if (this.confirming) {
      if (serializeColor(before, 'hsv') !== serializeColor(this.color, 'hsv'))
        this.event<WarColorPickerValueEvent>('draftChange', {
          value: this.currentValue,
          format: this.format,
        });
      this.requestUpdate();
      return;
    }
    if (serializeColor(before, 'hsv') !== serializeColor(this.color, 'hsv')) {
      const detail = { value: this.currentValue, format: this.format };
      this.event<WarColorPickerValueEvent>('valueChange', detail);
      this.onValueChange?.(detail);
      if (this.closeOnSelect) this.requestOpen(false, 'select');
    }
    if (this.value !== undefined) {
      const parsed = this.parseAny(this.value);
      if (parsed)
        this.color = normalize({
          ...parsed,
          a: this.alphaEnabled ? (parsed.a ?? 1) : 1,
        });
    }
    this.requestUpdate();
  }
  private setColor = (value: WarColorPickerValue): void => {
    if (this.disabled || this.readonly) return;
    const parsed = this.parseAny(value);
    if (!parsed) return;
    const before = this.color;
    this.input(parsed);
    this.commit(before);
  };
  private begin(event: PointerEvent, panel: Surface): void {
    if (this.disabled || this.readonly || event.button > 0 || this.gesture)
      return;
    event.preventDefault();
    const target = event.currentTarget as HTMLElement;
    (
      this.shadowRoot?.querySelector<HTMLElement>(
        `[data-surface="${panel}"]`,
      ) ?? target
    ).focus();
    target.setPointerCapture?.(event.pointerId);
    this.gesture = {
      start: { ...this.color },
      target,
      panel,
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
    };
    this.move(event);
  }
  private readonly move = (event: PointerEvent) => {
    const gesture = this.gesture;
    if (
      !gesture ||
      event.pointerId !== gesture.pointerId ||
      this.disabled ||
      this.readonly
    )
      return;
    const rect = gesture.target.getBoundingClientRect();
    const held =
      this.axisLockModifier === 'Shift'
        ? event.shiftKey
        : this.axisLockModifier === 'Alt'
          ? event.altKey
          : false;
    let cx = event.clientX,
      cy = event.clientY;
    if (!held) gesture.lock = undefined;
    else {
      const dx = cx - gesture.x,
        dy = cy - gesture.y;
      if (!gesture.lock && Math.max(Math.abs(dx), Math.abs(dy)) >= 4)
        gesture.lock = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
      if (gesture.lock === 'x') cy = gesture.y;
      else if (gesture.lock === 'y') cx = gesture.x;
    }
    const x = clamp((cx - rect.left) / (rect.width || 1), 1),
      y = clamp((cy - rect.top) / (rect.height || 1), 1);
    const nx = (cx - rect.left) / (rect.width || 1) - 0.5,
      ny = (cy - rect.top) / (rect.height || 1) - 0.5;
    const color = { ...this.color };
    const g = this.discGeometry;
    if (gesture.panel === 'area') {
      color.s = x * 100;
      color.v = (1 - y) * 100;
    } else if (gesture.panel === 'hue')
      color.h = (this.sliderOrientation === 'vertical' ? y : x) * 360;
    else if (gesture.panel === 'wheel') {
      const r = Math.min(1, Math.hypot(nx, ny) * 2);
      if (r > 0) color.h = angleHue(nx, ny);
      color.s = r * 100;
    } else if (gesture.panel === 'ring') {
      if (nx !== 0 || ny !== 0) color.h = angleHue(nx, ny);
    } else if (gesture.panel === 'inner') {
      color.s = clamp(((nx + 0.5 - (1 - g.square) / 2) / g.square) * 100);
      color.v = clamp((1 - (ny + 0.5 - (1 - g.square) / 2) / g.square) * 100);
    } else if (gesture.panel === 'tri') {
      const rad = (g.rotation * Math.PI) / 180,
        cos = Math.cos(rad),
        sin = Math.sin(rad);
      const sv = weightsToSv(
        triangleWeights(
          (nx * cos + ny * sin) / g.triangle,
          (-nx * sin + ny * cos) / g.triangle,
          1,
        ),
        color.s,
      );
      color.s = sv.s;
      color.v = sv.v;
    } else if (gesture.panel === 'value') color.v = x * 100;
    else color.a = this.sliderOrientation === 'vertical' ? y : x;
    this.input(color);
  };
  private readonly release = (event: PointerEvent) => {
    const gesture = this.gesture;
    if (!gesture || event.pointerId !== gesture.pointerId) return;
    this.move(event);
    this.gesture = undefined;
    if (gesture.target.hasPointerCapture?.(gesture.pointerId))
      gesture.target.releasePointerCapture(gesture.pointerId);
    if (!this.disabled && !this.readonly) this.commit(gesture.start);
  };
  private readonly cancel = () => this.cancelGesture();
  private cancelGesture(): void {
    const gesture = this.gesture;
    if (!gesture) return;
    this.color = normalize(gesture.start);
    this.gesture = undefined;
    if (gesture.target.hasPointerCapture?.(gesture.pointerId))
      gesture.target.releasePointerCapture(gesture.pointerId);
    this.requestUpdate();
  }
  private key(event: KeyboardEvent, panel: Surface): void {
    if (this.disabled || this.readonly) return;
    if (
      ![
        'ArrowRight',
        'ArrowLeft',
        'ArrowUp',
        'ArrowDown',
        'Home',
        'End',
        'PageUp',
        'PageDown',
      ].includes(event.key)
    )
      return;
    event.preventDefault();
    const before = { ...this.color },
      next = { ...this.color };
    const direction = ['ArrowRight', 'ArrowUp', 'PageUp', 'End'].includes(
      event.key,
    )
      ? 1
      : -1;
    const vertical = ['ArrowUp', 'ArrowDown'].includes(event.key);
    const channel =
      panel === 'area' || panel === 'inner' || panel === 'tri'
        ? vertical
          ? 'v'
          : 's'
        : panel === 'wheel'
          ? vertical
            ? 's'
            : 'h'
          : panel === 'hue' || panel === 'ring'
            ? 'h'
            : panel === 'value'
              ? 'v'
              : 'a';
    const max = channel === 'a' ? 1 : channel === 'h' ? 360 : 100;
    const pos = (n: number, fallback: number) =>
      Number.isFinite(n) && n > 0 ? n : fallback;
    const step =
      channel === 'a' ? pos(this.alphaStep, 0.01) : pos(this.keyboardStep, 1);
    const large = event.shiftKey || event.key.startsWith('Page');
    const amount =
      channel === 'a'
        ? step * (large ? 10 : 1)
        : large
          ? pos(this.largeStep, 10)
          : step;
    next[channel] =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? max
          : clamp(
              Math.round((next[channel] + direction * amount) / step) * step,
              max,
            );
    this.input(next);
    this.commit(before);
  }
  /** Fractions of the disc box: ring thickness, inscribed square side, triangle circumradius. */
  private get discGeometry() {
    const width =
      this.size === 'compact' ? 180 : this.size === 'expanded' ? 320 : 240;
    const thickness = Number.isFinite(this.ringThickness)
      ? this.ringThickness
      : 28;
    const ring = Math.min(60, Math.max(24, thickness)) / width;
    const inner = 0.5 - ring;
    return {
      ring,
      square: inner * 2 * Math.SQRT1_2 * 0.96,
      triangle: inner * 0.92,
      rotation: this.triangleRotation === 'fixed' ? 0 : this.color.h,
    };
  }
  private get discThumbs() {
    const g = this.discGeometry,
      c = this.color;
    const rad = (c.h * Math.PI) / 180;
    const wheel = {
      x: 50 + Math.sin(rad) * (c.s / 100) * 50,
      y: 50 - Math.cos(rad) * (c.s / 100) * 50,
    };
    const mid = (0.5 - g.ring / 2) * 100;
    const ring = { x: 50 + Math.sin(rad) * mid, y: 50 - Math.cos(rad) * mid };
    const inner = {
      x: ((1 - g.square) / 2 + (c.s / 100) * g.square) * 100,
      y: ((1 - g.square) / 2 + (1 - c.v / 100) * g.square) * 100,
    };
    const t = svToTriangle(c.s, c.v, g.triangle);
    const r = (g.rotation * Math.PI) / 180;
    const tri = {
      x: (0.5 + t.x * Math.cos(r) - t.y * Math.sin(r)) * 100,
      y: (0.5 + t.x * Math.sin(r) + t.y * Math.cos(r)) * 100,
    };
    return { wheel, ring, inner, tri };
  }
  private discSlider(
    surface: Surface,
    role: string,
    now: number,
    max: number,
    text: string,
  ) {
    return html`<div
      class="dslider"
      role="slider"
      data-surface=${surface}
      aria-roledescription=${role}
      aria-label=${role}
      aria-valuemin="0"
      aria-valuemax=${max}
      aria-valuenow=${Math.round(now)}
      aria-valuetext=${text}
      aria-disabled=${String(this.disabled)}
      aria-readonly=${String(this.readonly)}
      tabindex=${this.disabled ? -1 : 0}
      @keydown=${(event: KeyboardEvent) => this.key(event, surface)}
    >
      <span class=${`thumb ${surface}`} aria-hidden="true"></span>
    </div>`;
  }
  private beginDisc(event: PointerEvent): void {
    const target = event.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / (rect.width || 1) - 0.5,
      ny = (event.clientY - rect.top) / (rect.height || 1) - 0.5;
    const r = Math.hypot(nx, ny);
    if (r > 0.5) return;
    if (this.variant === 'wheel') return this.begin(event, 'wheel');
    const g = this.discGeometry;
    this.begin(
      event,
      r >= 0.5 - g.ring ? 'ring' : this.variant === 'ring' ? 'inner' : 'tri',
    );
  }
  private disc() {
    const c = this.color,
      wheel = this.variant === 'wheel';
    const sv = `${Math.round(c.s)} percent saturation, ${Math.round(c.v)} percent value`;
    const hue = `${Math.round(c.h)} degrees hue`;
    return html`<section data-panel="area" aria-label="area">
      <div
        class="disc"
        data-variant=${this.variant}
        @pointerdown=${(event: PointerEvent) => this.beginDisc(event)}
      >
        <canvas data-paint="disc" aria-hidden="true"></canvas>
        ${
          wheel
            ? this.discSlider(
                'wheel',
                '2D color wheel',
                c.h,
                360,
                `${hue}, ${Math.round(c.s)} percent saturation`,
              )
            : html`${this.discSlider('ring', 'Hue ring', c.h, 360, hue)}${this.discSlider(
                this.variant === 'ring' ? 'inner' : 'tri',
                this.variant === 'ring' ? '2D color area' : '2D color triangle',
                c.s,
                100,
                sv,
              )}`
        }
      </div>
      ${
        wheel && this.wheelValueSlider
          ? html`<div
              class="slider value"
              role="slider"
              data-surface="value"
              aria-label="Brightness"
              aria-valuemin="0"
              aria-valuemax="100"
              aria-valuenow=${Math.round(c.v)}
              aria-valuetext=${`${Math.round(c.v)} percent value`}
              tabindex=${this.disabled ? -1 : 0}
              @pointerdown=${(event: PointerEvent) => this.begin(event, 'value')}
              @keydown=${(event: KeyboardEvent) => this.key(event, 'value')}
            >
              <canvas data-paint="value" aria-hidden="true"></canvas
              ><span class="thumb" aria-hidden="true"></span>
            </div>`
          : nothing
      }
    </section>`;
  }
  private get context(): WarColorPickerSlotContext {
    return {
      value: this.currentValue,
      open: this.isOpen,
      setValue: this.setColor,
    };
  }
  private textInput() {
    return html`<input
        aria-label=${this.inputFormat === 'hex' ? 'Hex color' : 'Color value'}
        aria-invalid=${String(this.invalid)}
        aria-describedby=${this.invalid ? `${this.panelId}-error` : nothing}
        ?disabled=${this.disabled}
        ?readonly=${this.readonly}
        @input=${(event: Event) => {
          this.draft = (event.target as HTMLInputElement).value;
        }}
        @focus=${() => {
          if (this.openOnFocus) this.requestOpen(true, 'trigger');
        }}
        @blur=${() => this.commitText()}
        @keydown=${(event: KeyboardEvent) => {
          if (event.key === 'Enter') {
            event.preventDefault();
            this.commitText();
          }
          if (event.key === 'Escape') {
            this.draft = undefined;
            this.invalid = false;
            this.requestUpdate();
          }
        }}
      />${this.invalid ? html`<span id=${`${this.panelId}-error`} role="alert">Enter a valid color value.</span>` : nothing}`;
  }
  private commitText(): void {
    if (this.draft === undefined || this.disabled || this.readonly) return;
    const text = this.draft;
    let value: WarColorPickerValue | undefined;
    try {
      value = this.parseInput
        ? this.parseInput(text)
        : parseFormatted(text, this.formatOptions)?.color;
    } catch {
      value = undefined;
    }
    const parsed = value === undefined ? undefined : this.parseAny(value);
    if (!parsed) {
      this.invalid = true;
      this.event('invalidInput', { value: text });
      this.requestUpdate();
      return;
    }
    this.invalid = false;
    this.draft = undefined;
    this.setColor(parsed);
  }
  private syncInput(): void {
    for (const input of this.shadowRoot?.querySelectorAll<HTMLInputElement>(
      'input',
    ) ?? []) {
      if (this.draft !== undefined) continue;
      const start = input.selectionStart,
        end = input.selectionEnd,
        focused = this.shadowRoot?.activeElement === input;
      const text = this.formatAs(this.inputFormat);
      if (input.value !== text) input.value = text;
      if (focused && start !== null && end !== null)
        input.setSelectionRange(
          Math.min(start, text.length),
          Math.min(end, text.length),
        );
    }
  }
  private swatch() {
    return html`<button
      type="button"
      class="swatch"
      aria-label="Choose color"
      aria-haspopup="dialog"
      aria-expanded=${String(this.isOpen)}
      aria-controls=${this.panelId}
      ?disabled=${this.disabled}
      tabindex=${this.disabled ? -1 : 0}
      @click=${() => this.requestOpen(!this.isOpen, 'trigger')}
    >
      <canvas data-paint="swatch" aria-hidden="true"></canvas>
    </button>`;
  }
  private renderTrigger() {
    if (this.trigger === 'custom')
      return html`<div
        class="trigger custom"
        @keydown=${(event: KeyboardEvent) => {
          const target = event.composedPath()[0] as HTMLElement;
          if (!target.closest('button, a[href], input'))
            this.triggerProps.onKeyDown(event);
        }}
        @click=${() => this.requestOpen(!this.isOpen, 'trigger')}
      >
        <slot
          name="trigger"
          @slotchange=${() => {
            this.wireCustomTrigger();
            this.requestUpdate();
          }}
          >${this.triggerSlot?.(this.context)}</slot
        >
      </div>`;
    return html`<div class="trigger">
      ${this.trigger === 'input' && this.swatchPosition === 'end' ? this.textInput() : nothing}${this.swatch()}${this.trigger === 'input' && this.swatchPosition !== 'end' ? this.textInput() : nothing}
    </div>`;
  }
  private panel(panel: WarColorPickerPanel) {
    const custom = this.panelSlots[panel];
    if (custom)
      return html`<section
        data-panel=${panel}
        class=${panel}
        aria-label=${panel}
      >
        ${custom(this.context)}
      </section>`;
    if (panel === 'inputs')
      return html`<section
        data-panel=${panel}
        class="inputs"
        aria-label="Color input"
      >
        ${this.textInput()}
      </section>`;
    if (panel === 'preview')
      return html`<section
        data-panel=${panel}
        class="preview"
        aria-label=${`Preview ${this.currentValue}`}
      >
        <canvas data-paint="preview" aria-hidden="true"></canvas>
      </section>`;
    if (panel === 'eyedropper')
      return html`<section
        data-panel=${panel}
        class="eyedropper"
        aria-label="Eyedropper"
      >
        <slot name="eyedropper"></slot>
      </section>`;
    if (panel === 'area' && this.variant !== 'square') return this.disc();
    const area = panel === 'area',
      alpha = panel === 'alpha';
    const value = area ? this.color.s : alpha ? this.color.a : this.color.h;
    const text = area
      ? `${Math.round(this.color.s)} percent saturation, ${Math.round(this.color.v)} percent value`
      : alpha
        ? `${Math.round(this.color.a * 100)} percent opacity`
        : `${Math.round(this.color.h)} degrees hue`;
    return html`<section data-panel=${panel} aria-label=${panel}>
      <div
        class=${area ? 'area' : `slider ${panel}`}
        role="slider"
        aria-label=${area ? 'Saturation and value' : alpha ? 'Opacity' : 'Hue'}
        aria-valuemin="0"
        aria-valuemax=${area ? 100 : alpha ? 1 : 360}
        aria-valuenow=${value}
        aria-valuetext=${text}
        aria-orientation=${area ? 'horizontal' : this.sliderOrientation}
        aria-disabled=${String(this.disabled)}
        aria-readonly=${String(this.readonly)}
        tabindex=${this.disabled ? -1 : 0}
        @pointerdown=${(event: PointerEvent) => this.begin(event, panel)}
        @keydown=${(event: KeyboardEvent) => this.key(event, panel)}
      >
        <canvas data-paint=${panel} aria-hidden="true"></canvas
        ><span class="thumb" aria-hidden="true"></span>
      </div>
    </section>`;
  }
  protected override render() {
    const width =
      this.size === 'compact' ? 180 : this.size === 'expanded' ? 320 : 240;
    const gap =
      this.size === 'compact' ? 8 : this.size === 'expanded' ? 16 : 12;
    const vertical = this.sliderOrientation === 'vertical';
    const tracks = this.panelList
      .filter((p) => p === 'hue' || p === 'alpha')
      .map(() => 'max(24px, var(--war-color-picker-slider, 24px))')
      .join(' ');
    return html`<style>
        .panel {
          width: var(--war-color-picker-width, ${width}px);
          padding: var(--war-color-picker-gap, ${gap}px);
        }
        .layout {
          gap: var(--war-color-picker-gap, ${gap}px);
        }
        .slider {
          height: max(
            24px,
            var(
              --war-color-picker-slider,
              ${this.size === 'compact' ? 16 : this.size === 'expanded' ? 32 : 24}px
            )
          );
        }
        .vertical .slider {
          height: 100%;
        }
        .disc .thumb.wheel {
          left: ${this.discThumbs.wheel.x}%;
          top: ${this.discThumbs.wheel.y}%;
        }
        .disc .thumb.ring {
          left: ${this.discThumbs.ring.x}%;
          top: ${this.discThumbs.ring.y}%;
        }
        .disc .thumb.inner {
          left: ${this.discThumbs.inner.x}%;
          top: ${this.discThumbs.inner.y}%;
        }
        .disc .thumb.tri {
          left: ${this.discThumbs.tri.x}%;
          top: ${this.discThumbs.tri.y}%;
        }
        ${
            this.responsive
              ? `.panel { width: 100%; min-width: ${Math.max(0, this.minSize)}px; ${this.maxSize > 0 ? `max-width: ${this.maxSize}px;` : ''} box-sizing: border-box; }`
              : ''
          }
          .area {
          aspect-ratio: ${this.ratio};
        }
        .slider.value .thumb {
          left: ${this.color.v}%;
        }
        .area .thumb {
          left: ${this.color.s}%;
          top: ${100 - this.color.v}%;
        }
        .hue .thumb {
          left: ${vertical ? 50 : (this.color.h / 360) * 100}%;
          top: ${vertical ? (this.color.h / 360) * 100 : 50}%;
        }
        .alpha .thumb {
          left: ${vertical ? 50 : this.color.a * 100}%;
          top: ${vertical ? this.color.a * 100 : 50}%;
        }
        ${
            this.modalLike
              ? ''
              : `.overlay {
          left: ${this.geometry.x}px;
          top: ${this.geometry.y}px;
          width: ${this.geometry.width}px;
        }`
          }
          .vertical {
          grid-template-columns: ${this.position === 'start' ? `${tracks} minmax(0, 1fr)` : `minmax(0, 1fr) ${tracks}`};
        }
      </style>
      ${this.displayMode === 'inline' ? nothing : this.renderTrigger()}
      ${
        this.displayMode === 'inline' || this.isOpen
          ? html`${this.modalLike ? html`<div class="backdrop" data-backdrop></div>` : nothing}
              <div
                id=${this.panelId}
                data-density=${this.density}
                class=${
                  this.displayMode === 'inline'
                    ? 'panel'
                    : `panel overlay ${this.displayMode}`
                }
                role=${this.displayMode === 'inline' ? 'group' : 'dialog'}
                aria-modal=${this.modalLike ? 'true' : nothing}
                data-commit-mode=${this.modalLike ? this.commitMode : nothing}
                aria-label="Color picker"
                data-sheet-height=${this.displayMode === 'bottom-sheet' ? this.sheetHeight : nothing}
                @keydown=${(event: KeyboardEvent) => this.trapFocus(event)}
              >
                ${this.displayMode === 'bottom-sheet' ? this.handle() : nothing}
                <div class=${vertical ? 'layout vertical' : 'layout'}>
                  ${repeat(
                    this.panelList,
                    (p) => p,
                    (p) => this.panel(p),
                  )}
                </div>
                ${
                  this.confirming
                    ? html`<div class="footer">
                        <button
                          type="button"
                          data-action="cancel"
                          @click=${() => this.requestOpen(false, 'escape')}
                        >
                          ${this.cancelLabel}
                        </button>
                        <button
                          type="button"
                          data-action="apply"
                          @click=${() => this.apply()}
                        >
                          ${this.applyLabel}
                        </button>
                      </div>`
                    : nothing
                }
              </div>`
          : nothing
      }`;
  }
  private paintDisc(canvas: HTMLCanvasElement): void {
    const size = 144;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const image = ctx.createImageData(size, size);
    const g = this.discGeometry,
      c = this.color;
    const rad = (g.rotation * Math.PI) / 180,
      cos = Math.cos(rad),
      sin = Math.sin(rad);
    for (let py = 0; py < size; py++)
      for (let px = 0; px < size; px++) {
        const nx = (px + 0.5) / size - 0.5,
          ny = (py + 0.5) / size - 0.5;
        const r = Math.hypot(nx, ny);
        let rgb: number[] | undefined;
        if (r <= 0.5) {
          if (this.variant === 'wheel')
            rgb = channels({ h: angleHue(nx, ny), s: r * 200, v: c.v });
          else if (r >= 0.5 - g.ring)
            rgb = channels({ h: angleHue(nx, ny), s: 100, v: 100 });
          else if (this.variant === 'ring') {
            const sx = (nx + 0.5 - (1 - g.square) / 2) / g.square,
              sy = (ny + 0.5 - (1 - g.square) / 2) / g.square;
            if (sx >= 0 && sx <= 1 && sy >= 0 && sy <= 1)
              rgb = channels({ h: c.h, s: sx * 100, v: (1 - sy) * 100 });
          } else {
            const w = triangleWeights(
              (nx * cos + ny * sin) / g.triangle,
              (-nx * sin + ny * cos) / g.triangle,
              1,
              false,
            );
            if (w.every((n) => n >= 0)) {
              const sv = weightsToSv(w, c.s);
              rgb = channels({ h: c.h, s: sv.s, v: sv.v });
            }
          }
        }
        const i = (py * size + px) * 4;
        if (rgb) {
          image.data[i] = rgb[0]!;
          image.data[i + 1] = rgb[1]!;
          image.data[i + 2] = rgb[2]!;
          image.data[i + 3] = 255;
        }
      }
    ctx.putImageData(image, 0, 0);
  }
  private paint(): void {
    for (const canvas of this.shadowRoot?.querySelectorAll<HTMLCanvasElement>(
      'canvas',
    ) ?? []) {
      const kind = canvas.dataset.paint;
      if (kind === 'disc') {
        this.paintDisc(canvas);
        continue;
      }
      const area = kind === 'area',
        vertical =
          !area &&
          this.sliderOrientation === 'vertical' &&
          (kind === 'hue' || kind === 'alpha');
      canvas.width = area ? 180 : vertical ? 24 : 180;
      canvas.height = area ? 120 : vertical ? 120 : 24;
      const ctx = canvas.getContext('2d');
      if (!ctx) continue;
      const color = (c: WarColorPickerColor) => serializeColor(c, 'rgb');
      if (area) {
        ctx.fillStyle = color({ h: this.color.h, s: 100, v: 100 });
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        const saturation = ctx.createLinearGradient(0, 0, canvas.width, 0);
        saturation.addColorStop(0, color({ h: 0, s: 0, v: 100 }));
        saturation.addColorStop(1, color({ h: 0, s: 0, v: 100, a: 0 }));
        ctx.fillStyle = saturation;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        const value = ctx.createLinearGradient(0, 0, 0, canvas.height);
        value.addColorStop(0, color({ h: 0, s: 0, v: 0, a: 0 }));
        value.addColorStop(1, color({ h: 0, s: 0, v: 0 }));
        ctx.fillStyle = value;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      } else {
        for (let x = 0; x < canvas.width; x += 8)
          for (let y = 0; y < canvas.height; y += 8) {
            ctx.fillStyle = color({
              h: 0,
              s: 0,
              v: (x / 8 + y / 8) % 2 ? 75 : 95,
            });
            ctx.fillRect(x, y, 8, 8);
          }
        if (kind === 'hue' || kind === 'alpha' || kind === 'value') {
          const gradient = ctx.createLinearGradient(
            0,
            0,
            vertical ? 0 : canvas.width,
            vertical ? canvas.height : 0,
          );
          if (kind === 'value') {
            gradient.addColorStop(0, color({ h: 0, s: 0, v: 0 }));
            gradient.addColorStop(1, color({ ...this.color, v: 100, a: 1 }));
          } else if (kind === 'hue')
            for (let i = 0; i <= 6; i++)
              gradient.addColorStop(
                i / 6,
                color({ h: i * 60, s: 100, v: 100 }),
              );
          else {
            gradient.addColorStop(0, color({ ...this.color, a: 0 }));
            gradient.addColorStop(1, color({ ...this.color, a: 1 }));
          }
          ctx.fillStyle = gradient;
        } else
          ctx.fillStyle = color(
            kind === 'swatch' && this.confirming && this.baseline
              ? this.baseline
              : this.color,
          );
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    }
  }
}
defineWarElement('color-picker', WarColorPicker);
