import { html, nothing, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { live } from 'lit/directives/live.js';
import { styleMap } from 'lit/directives/style-map.js';
import type { evaluateExpression } from './numeric-expression.js';
import {
  displayValue,
  editText,
  limitValue,
  parseText,
  separators,
  type NumericHooks,
} from './numeric-format.js';
import { exactDecimal, pseudoLocalize } from './numeric-i18n.js';
import { diagnose, numericReferenceStates } from './numeric-diagnostics.js';
import { Repeater } from './numeric-repeat.js';
import { matches, watchMedia, watchWidth } from './numeric-shared.js';
import {
  applyNumericTokens,
  createNumericTheme,
  exportNumericTokens,
  scaleRatio,
} from './numeric-theme.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { numericStyles } from './numeric-styles.js';

/** Local usage counters of one field. */
export interface NumericStats {
  changes: number;
  commits: number;
  steps: number;
  pastes: number;
  undos: number;
  rejected: number;
}

/** Typed events of WarNumericTextBox, keyed by event name. */
export interface WarNumericEventMap {
  'war-change': CustomEvent<WarNumericChangeDetail>;
  'war-commit': CustomEvent<WarNumericChangeDetail>;
  'war-input': CustomEvent<WarNumericChangeDetail>;
  'war-cell-move': CustomEvent<{
    direction: 'up' | 'down' | 'next' | 'previous';
    value: number | null;
  }>;
}

export interface WarNumericChangeDetail {
  value: number | null;
  /** Exact decimal text when valueType is string or bigint. */
  exact?: string | null;
}

/**
 * A text field that holds a number or null, exposed as a spin button.
 * @tag war-numeric-text-box
 * @fires war-change - The committed value changed.
 * @csspart label - Field label.
 * @csspart input - Native field.
 * @csspart description - Helper text.
 * @csspart row - Row holding the field and its buttons.
 * @csspart spinner - Increase and decrease buttons (also spinner-up, spinner-down).
 * @csspart spinners - Group of spin buttons.
 * @csspart clear - Clear button.
 * @csspart valid - Valid indicator.
 * @csspart adornment-start - Content before the field.
 * @csspart adornment-end - Content after the field.
 * @csspart caption - Caption below the field.
 * @csspart range-bar - Range bar.
 * @csspart range - Range slider.
 * @csspart converted - Converted amount.
 * @csspart tooltip - Tooltip.
 * @csspart empty - Content shown while empty.
 * @slot start - Content before the field.
 * @slot end - Content after the field.
 * @slot caption - Caption content.
 * @slot tooltip - Tooltip content.
 * @slot empty - Content shown while the field is empty.
 */
export class WarNumericTextBox extends WarElement {
  static readonly formAssociated = true;

  static override shadowRootOptions: ShadowRootInit = {
    ...WarElement.shadowRootOptions,
    delegatesFocus: true,
  };

  static override properties = {
    name: { reflect: true },
    value: {
      converter: (text: string | null) =>
        text === null || text.trim() === '' ? null : Number(text),
    },
    min: { type: Number },
    max: { type: Number },
    step: { type: Number },
    integer: { type: Boolean },
    valueType: { attribute: 'value-type' },
    exact: {},
    repeat: { type: Boolean },
    acceleration: { type: Number },
    paste: { converter: (text: string | null) => text !== 'false' },
    pasteMode: { attribute: 'paste-mode' },
    allowIntermediate: { type: Boolean, attribute: 'allow-intermediate' },
    suggestions: {},
    history: { type: Boolean },
    maxPoints: { type: Number, attribute: 'max-points' },
    allowExpressions: { type: Boolean, attribute: 'allow-expressions' },
    rangeBar: { type: Boolean, attribute: 'range-bar' },
    rangeBarEditable: { type: Boolean, attribute: 'range-bar-editable' },
    link: {},
    dependsOn: { attribute: 'depends-on' },
    showValid: { type: Boolean, attribute: 'show-valid' },
    asyncValidator: { attribute: false },
    valid: { type: Boolean, reflect: true },
    pending: { type: Boolean, reflect: true },
    asyncError: { state: true },
    recent: { state: true },
    label: {},
    description: {},
    accessibleName: { attribute: 'aria-label' },
    disabled: { type: Boolean, reflect: true },
    readonly: { type: Boolean, reflect: true },
    plaintext: { type: Boolean, reflect: true },
    clamp: { converter: (text: string | null) => text !== 'false' },
    allowNegative: {
      attribute: 'allow-negative',
      converter: (text: string | null) => text !== 'false',
    },
    decimals: { type: Number },
    roundingMode: { attribute: 'rounding-mode' },
    allowedValues: { attribute: false },
    defaultValue: {
      attribute: 'default-value',
      converter: (text: string | null) =>
        text === null || text.trim() === '' ? null : Number(text),
    },
    wheel: { type: Boolean },
    showSpinners: { type: Boolean, attribute: 'show-spinners' },
    clearable: { type: Boolean },
    locale: {},
    format: {},
    currency: {},
    currencyDisplay: { attribute: 'currency-display' },
    unit: {},
    unitDisplay: { attribute: 'unit-display' },
    notation: {},
    numberingSystem: { attribute: 'numbering-system' },
    prefix: {},
    suffix: {},
    parser: { attribute: false },
    formatter: { attribute: false },
    filterKeys: { type: Boolean, attribute: 'filter-keys' },
    liveUpdate: { type: Boolean, attribute: 'live-update' },
    debounce: { type: Number },
    selectOnFocus: { type: Boolean, attribute: 'select-on-focus' },
    shortcuts: { type: Boolean },
    inputMode: { attribute: 'inputmode' },
    enterKeyHint: { attribute: 'enterkeyhint' },
    placeholder: {},
    required: { type: Boolean, reflect: true },
    validators: { attribute: false },
    warnAbove: { type: Number, attribute: 'warn-above' },
    warnBelow: { type: Number, attribute: 'warn-below' },
    hint: {},
    error: {},
    messages: { attribute: false },
    size: { reflect: true },
    align: { reflect: true },
    tabularNums: { type: Boolean, attribute: 'tabular-nums', reflect: true },
    draft: { state: true },
    focused: { type: Boolean, reflect: true },
    notice: { state: true },
    badInput: { state: true },
    dirty: { type: Boolean, reflect: true },
    touched: { type: Boolean, reflect: true },
    invalid: { type: Boolean, reflect: true },
    warning: { type: Boolean, reflect: true },
    submitFormat: { attribute: 'submit-format' },
    controlled: { type: Boolean },
    cell: { type: Boolean, reflect: true },
    formula: {},
    linkedFields: { attribute: 'linked-fields' },
    pairWith: { attribute: 'pair-with' },
    convertTo: { attribute: 'convert-to' },
    rates: {
      converter: (text: string | null) => {
        try {
          return text
            ? (JSON.parse(text) as Record<string, number>)
            : undefined;
        } catch {
          return undefined;
        }
      },
    },
    persistKey: { attribute: 'persist-key' },
    interaction: { type: Boolean },
    testing: { type: Boolean, reflect: true },
    labelPosition: { attribute: 'label-position', reflect: true },
    startAdornment: { attribute: 'start-adornment' },
    endAdornment: { attribute: 'end-adornment' },
    spinnerStyle: { attribute: 'spinner-style', reflect: true },
    width: { reflect: true },
    digits: { type: Number },
    inline: { type: Boolean, reflect: true },
    signColors: { type: Boolean, attribute: 'sign-colors' },
    sign: { reflect: true },
    thresholds: {},
    band: { type: Number, reflect: true },
    animateChanges: { type: Boolean, attribute: 'animate' },
    duration: { type: Number },
    motion: {},
    density: { reflect: true },
    caption: {},
    showRange: { type: Boolean, attribute: 'show-range' },
    shown: { state: true },
    announce: { type: Boolean },
    announceLevel: { attribute: 'announce-level' },
    textAlternative: { attribute: 'text-alternative' },
    posInSet: { type: Number, attribute: 'aria-posinset' },
    setSize: { type: Number, attribute: 'aria-setsize' },
    keyboardAlternatives: { type: Boolean, attribute: 'keyboard-alternatives' },
    tooltip: {},
    showOnFocus: { type: Boolean, attribute: 'show-on-focus' },
    forcedColors: { type: Boolean, attribute: 'forced-colors', reflect: true },
    touchTargets: { attribute: 'touch-targets' },
    touch: { type: Boolean, reflect: true },
    clock: { attribute: false },
    hovered: { state: true },
    tokens: { attribute: false },
    brand: {},
    theme: { reflect: true },
    colorScale: { attribute: 'color-scale' },
    palette: {},
    fontScale: { type: Number, attribute: 'font-scale' },
    dateFormat: { attribute: 'date-format' },
    calendar: {},
    timeZone: { attribute: 'time-zone' },
    bidi: {},
    isolate: { type: Boolean, reflect: true },
    messageFormat: { attribute: 'message-format' },
    abbreviate: { type: Boolean },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale' },
    writingMode: { attribute: 'writing-mode' },
    lineHeight: { type: Number, attribute: 'line-height' },
    fixedLocale: { type: Boolean, attribute: 'fixed-locale' },
    adapter: { attribute: false },
    perf: { type: Boolean },
    renderBudget: { type: Number, attribute: 'render-budget' },
    errorState: { attribute: false },
    emptyContent: { attribute: 'empty-content' },
    loading: { type: Boolean, reflect: true },
    resizeMode: { attribute: 'resize-mode', reflect: true },
    minSize: { type: Number, attribute: 'min-size' },
    compact: { type: Boolean, reflect: true },
  };

  static override styles = numericStyles;

  /** Key used in native form submission. */
  declare name: string;
  declare value: number | null;
  declare min: number | undefined;
  declare max: number | undefined;
  declare step: number;
  declare integer: boolean;
  /** How the value is kept: a double, or exact decimal text for large and precise numbers. */
  declare valueType: 'number' | 'string' | 'bigint';
  declare exact: string | null;
  declare repeat: boolean;
  declare acceleration: number;
  declare paste: boolean;
  declare pasteMode: 'parse' | 'digits' | 'plain';
  declare allowIntermediate: boolean;
  declare suggestions: string;
  declare history: boolean;
  declare maxPoints: number;
  declare allowExpressions: boolean;
  declare rangeBar: boolean;
  declare rangeBarEditable: boolean;
  declare link: string;
  declare dependsOn: '' | 'gt' | 'gte' | 'lt' | 'lte' | 'eq';
  declare showValid: boolean;
  declare asyncValidator:
    ((value: number | null) => Promise<string | null>) | undefined;
  declare valid: boolean;
  declare pending: boolean;
  declare private asyncError: string;
  declare private recent: number[];
  declare label: string;
  declare description: string;
  declare accessibleName: string;
  declare disabled: boolean;
  declare readonly: boolean;
  declare plaintext: boolean;
  declare clamp: boolean;
  declare allowNegative: boolean;
  declare decimals: number | undefined;
  declare roundingMode: 'round' | 'floor' | 'ceil' | 'trunc';
  declare allowedValues: number[] | undefined;
  declare defaultValue: number | null;
  declare wheel: boolean;
  declare showSpinners: boolean;
  declare clearable: boolean;
  declare locale: string;
  declare format: '' | 'decimal' | 'currency' | 'percent' | 'unit' | 'date';
  declare currency: string;
  declare currencyDisplay: 'symbol' | 'code' | 'name' | 'narrowSymbol';
  declare unit: string;
  declare unitDisplay: 'short' | 'long' | 'narrow';
  declare notation: '' | 'standard' | 'compact' | 'scientific';
  declare numberingSystem: string;
  declare prefix: string;
  declare suffix: string;
  declare parser: ((text: string) => number | null) | undefined;
  declare formatter: ((value: number) => string) | undefined;
  declare filterKeys: boolean;
  declare liveUpdate: boolean;
  declare debounce: number;
  declare selectOnFocus: boolean;
  declare shortcuts: boolean;
  declare inputMode: string;
  declare enterKeyHint: string;
  declare placeholder: string;
  declare required: boolean;
  declare validators: ((value: number | null) => string | null)[] | undefined;
  declare warnAbove: number | undefined;
  declare warnBelow: number | undefined;
  declare hint: string;
  declare error: string;
  declare messages: Record<string, string> | undefined;
  declare size: 'sm' | 'md' | 'lg';
  declare align: 'start' | 'center' | 'end';
  declare tabularNums: boolean;
  declare dirty: boolean;
  declare touched: boolean;
  declare invalid: boolean;
  declare warning: boolean;
  declare submitFormat: 'raw' | 'display' | 'minor';
  declare controlled: boolean;
  declare cell: boolean;
  declare formula: string;
  declare linkedFields: string;
  declare pairWith: string;
  declare convertTo: string;
  declare rates: Record<string, number> | undefined;
  declare persistKey: string;
  declare interaction: boolean;
  declare testing: boolean;
  declare labelPosition: 'top' | 'start' | 'floating' | 'hidden';
  declare startAdornment: string;
  declare endAdornment: string;
  declare spinnerStyle: 'inline' | 'stacked' | 'split';
  declare width: 'auto' | 'content' | 'full';
  declare digits: number;
  declare inline: boolean;
  declare signColors: boolean;
  declare sign: '' | 'positive' | 'negative' | 'zero';
  declare thresholds: string;
  declare band: number;
  declare animateChanges: boolean;
  declare duration: number;
  declare motion: 'auto' | 'reduce' | 'full';
  declare density: 'compact' | 'comfortable' | 'spacious';
  declare caption: string;
  declare showRange: boolean;
  declare private shown: number | null;
  declare announce: boolean;
  declare announceLevel: 'polite' | 'assertive';
  declare textAlternative: string;
  declare posInSet: number | undefined;
  declare setSize: number | undefined;
  declare keyboardAlternatives: boolean;
  declare tooltip: string;
  declare showOnFocus: boolean;
  declare forcedColors: boolean;
  declare touchTargets: 'auto' | 'on' | 'off';
  declare touch: boolean;
  declare clock: (() => number) | undefined;
  declare private hovered: boolean;
  declare tokens: Record<string, string> | undefined;
  declare brand: string;
  declare theme: '' | 'light' | 'dark' | 'auto' | 'high-contrast';
  declare colorScale: '' | 'sequential' | 'diverging';
  declare palette: 'primary' | 'success' | 'warning' | 'danger';
  declare fontScale: number;
  declare dateFormat: 'short' | 'medium' | 'long' | 'full';
  declare calendar: string;
  declare timeZone: string;
  declare bidi: '' | 'auto' | 'ltr' | 'rtl';
  declare isolate: boolean;
  declare messageFormat: string;
  declare abbreviate: boolean;
  declare pseudoLocale: boolean;
  declare writingMode: '' | 'horizontal-tb' | 'vertical-rl' | 'vertical-lr';
  declare lineHeight: number;
  declare fixedLocale: boolean;
  /** Maps between the number and the shape of an application model. */
  declare perf: boolean;
  declare renderBudget: number;
  /** Message of the last error thrown by a custom function; empty when healthy. */
  declare errorState: string;
  declare emptyContent: string;
  declare loading: boolean;
  declare resizeMode: 'fixed' | 'fluid';
  declare minSize: number;
  declare compact: boolean;
  declare adapter:
    | {
        toModel(value: number | null): unknown;
        fromModel(model: unknown): number | null;
      }
    | undefined;
  declare protected draft: string | null;
  declare focused: boolean;
  declare private notice: string;
  declare private badInput: boolean;

  private readonly internals: ElementInternals | undefined =
    this.attachInternals?.();
  private initialValue: number | null = null;
  private formDisabled = false;
  private keepDraft = false;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private asyncTimer: ReturnType<typeof setTimeout> | undefined;
  private asyncRun = 0;
  private features: Promise<void> | undefined;
  private expression: typeof evaluateExpression | undefined;
  private unlink: (() => void) | undefined;
  private frame = 0;
  private renderStart = 0;
  private perfStats = { renders: 0, last: 0, over: 0 };
  private events: { name: string; detail: unknown }[] = [];
  private stopSize: (() => void) | undefined;
  private paused = false;
  private queued: { value: number | null } | undefined;
  private destroyed = false;
  private errorQueued = '';
  private appliedTokens = new Set<string>();
  private stopMedia: (() => void)[] = [];
  private log: { from: number | null; to: number | null; at: number }[] = [];
  private unformula: (() => void) | undefined;
  private formulaKey = '';
  private unpair: (() => void) | undefined;
  private paired: Element | null = null;
  private counts: NumericStats = {
    changes: 0,
    commits: 0,
    steps: 0,
    pastes: 0,
    undos: 0,
    rejected: 0,
  };
  private linked: Element | null = null;
  private readonly repeater = new Repeater(
    (count) => this.stepBy(count),
    () => this.acceleration,
  );
  private past: (number | null)[] = [];
  private future: (number | null)[] = [];

  constructor() {
    super();
    this.name = '';
    this.value = null;
    this.step = 1;
    this.integer = false;
    this.valueType = 'number';
    this.exact = null;
    this.repeat = false;
    this.acceleration = 1;
    this.paste = true;
    this.pasteMode = 'parse';
    this.allowIntermediate = false;
    this.suggestions = '';
    this.history = false;
    this.maxPoints = 100;
    this.allowExpressions = false;
    this.rangeBar = false;
    this.rangeBarEditable = false;
    this.link = '';
    this.dependsOn = '';
    this.showValid = false;
    this.valid = false;
    this.pending = false;
    this.asyncError = '';
    this.recent = [];
    this.label = '';
    this.description = '';
    this.accessibleName = '';
    this.disabled = false;
    this.readonly = false;
    this.plaintext = false;
    this.draft = null;
    this.clamp = true;
    this.allowNegative = true;
    this.roundingMode = 'round';
    this.defaultValue = null;
    this.wheel = false;
    this.showSpinners = false;
    this.clearable = false;
    this.locale = '';
    this.format = '';
    this.currency = 'USD';
    this.currencyDisplay = 'symbol';
    this.unit = '';
    this.unitDisplay = 'short';
    this.notation = '';
    this.numberingSystem = '';
    this.prefix = '';
    this.suffix = '';
    this.filterKeys = false;
    this.liveUpdate = false;
    this.debounce = 0;
    this.selectOnFocus = false;
    this.shortcuts = false;
    this.inputMode = '';
    this.enterKeyHint = '';
    this.placeholder = '';
    this.required = false;
    this.hint = '';
    this.error = '';
    this.size = 'md';
    this.align = 'start';
    this.tabularNums = false;
    this.focused = false;
    this.notice = '';
    this.badInput = false;
    this.dirty = false;
    this.touched = false;
    this.invalid = false;
    this.warning = false;
    this.submitFormat = 'raw';
    this.controlled = false;
    this.cell = false;
    this.formula = '';
    this.linkedFields = '';
    this.pairWith = '';
    this.convertTo = '';
    this.interaction = false;
    this.testing = false;
    this.labelPosition = 'top';
    this.startAdornment = '';
    this.endAdornment = '';
    this.spinnerStyle = 'inline';
    this.width = 'auto';
    this.digits = 0;
    this.inline = false;
    this.signColors = false;
    this.sign = '';
    this.thresholds = '';
    this.band = 0;
    this.animateChanges = false;
    this.duration = 400;
    this.motion = 'auto';
    this.density = 'comfortable';
    this.caption = '';
    this.showRange = false;
    this.shown = null;
    this.announce = false;
    this.announceLevel = 'polite';
    this.textAlternative = '';
    this.keyboardAlternatives = false;
    this.tooltip = '';
    this.showOnFocus = false;
    this.forcedColors = false;
    this.touchTargets = 'auto';
    this.touch = false;
    this.hovered = false;
    this.brand = '';
    this.theme = '';
    this.colorScale = '';
    this.palette = 'primary';
    this.fontScale = 1;
    this.dateFormat = 'medium';
    this.calendar = '';
    this.timeZone = '';
    this.bidi = '';
    this.isolate = false;
    this.messageFormat = '';
    this.abbreviate = false;
    this.pseudoLocale = false;
    this.writingMode = '';
    this.lineHeight = 0;
    this.fixedLocale = false;
    this.perf = false;
    this.renderBudget = 16;
    this.errorState = '';
    this.emptyContent = '';
    this.loading = false;
    this.resizeMode = 'fixed';
    this.minSize = 0;
    this.compact = false;
    this.addEventListener('pointerenter', () => (this.hovered = true));
    this.addEventListener('pointerleave', () => (this.hovered = false));
  }

  protected override willUpdate(changed: PropertyValues): void {
    this.renderStart = performance.now();
    if (typeof this.value !== 'number' || !Number.isFinite(this.value))
      this.value = null;
    if (changed.has('value') && !this.keepDraft) this.draft = null;
    this.keepDraft = false;
    if (this.valueType !== 'number') {
      if (this.exact !== null && this.value === null)
        this.value = Number(this.exact);
      else if (
        this.exact !== null &&
        Number(Number(this.exact).toPrecision(15)) !== this.value
      )
        this.exact = null;
    }
    if (changed.has('value') && this.asyncValidator) this.runAsync();
    this.sign =
      this.signColors && this.value !== null
        ? this.value > 0
          ? 'positive'
          : this.value < 0
            ? 'negative'
            : 'zero'
        : '';
    this.touch =
      this.touchTargets === 'on' ||
      (this.touchTargets === 'auto' && matches('(pointer: coarse)'));
    const marks = this.thresholds
      .split(',')
      .map(Number)
      .filter(Number.isFinite);
    this.band =
      this.value === null
        ? 0
        : marks.filter((mark) => this.value! >= mark).length;
    if (changed.has('value') && this.animateChanges && this.draft === null)
      this.animateTo(
        changed.get('value') as number | null | undefined,
        this.value,
      );
    if (this.allowExpressions || this.formula) void this.loadFeatures();
    const message = this.validationMessage();
    this.invalid = message !== '';
    this.warning = !this.invalid && this.warningMessage() !== '';
    this.dirty = this.value !== this.initialValue;
    this.valid =
      !this.invalid && this.value !== null && (this.touched || this.dirty);
  }

  /** Resolves when the lazily loaded parts the current options need are ready. */
  get featuresReady(): Promise<void> {
    return this.features ?? Promise.resolve();
  }

  private loadFeatures(): Promise<void> {
    this.features ??= import('./numeric-expression.js').then((module) => {
      this.expression = module.evaluateExpression;
    });
    return this.features;
  }

  private runAsync(): void {
    clearTimeout(this.asyncTimer);
    const validator = this.asyncValidator;
    if (!validator) return;
    this.pending = true;
    this.asyncTimer = setTimeout(() => {
      const id = ++this.asyncRun;
      validator(this.value).then(
        (message) => {
          if (id !== this.asyncRun) return;
          this.asyncError = message ?? '';
          this.pending = false;
        },
        () => {
          if (id !== this.asyncRun) return;
          this.asyncError = '';
          this.pending = false;
        },
      );
    }, this.debounce);
  }

  private now(): number {
    return this.clock ? this.clock() : Date.now();
  }

  /** Plain-language summary of the latest changes, newest last. */
  describeChanges(limit = 3): string {
    const show = (value: number | null) =>
      value === null ? 'empty' : this.display(value);
    const parts = this.log
      .slice(-limit)
      .map((entry) => `from ${show(entry.from)} to ${show(entry.to)}`);
    if (!parts.length) return 'No changes yet.';
    return `Changed ${parts.join(', then ')}.`;
  }

  get changeSummary(): string {
    return this.describeChanges();
  }

  /** Text description of the current value, for assistive technology and tests. */
  describe(): string {
    const label = this.label || this.accessibleName;
    const value = this.value === null ? 'empty' : this.display(this.value);
    const bounds = [
      typeof this.min === 'number' ? `minimum ${this.display(this.min)}` : '',
      typeof this.max === 'number' ? `maximum ${this.display(this.max)}` : '',
    ].filter(Boolean);
    return [label ? `${label}: ${value}` : value, ...bounds].join(', ');
  }

  private valueText(): string | undefined {
    if (this.value === null) return undefined;
    const shown = this.display(this.value);
    return this.textAlternative
      ? this.textAlternative.replace('{value}', shown)
      : shown;
  }

  /** True when motion should be skipped, by the motion option or the system setting. */
  get reducedMotion(): boolean {
    return (
      this.motion === 'reduce' ||
      (this.motion === 'auto' && matches('(prefers-reduced-motion: reduce)'))
    );
  }

  private animateTo(from: number | null | undefined, to: number | null): void {
    cancelAnimationFrame(this.frame);
    if (
      typeof from !== 'number' ||
      to === null ||
      this.reducedMotion ||
      this.duration <= 0
    ) {
      this.shown = null;
      return;
    }
    const places = String(to).split('.')[1]?.length ?? 0;
    const start = performance.now();
    const tick = (): void => {
      const done = Math.min(1, (performance.now() - start) / this.duration);
      this.shown =
        done >= 1 ? null : Number((from + (to - from) * done).toFixed(places));
      if (done < 1) this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
    this.shown = from;
  }

  private watchLink(): void {
    const root = this.getRootNode() as Document | ShadowRoot;
    const other = this.link ? (root.getElementById?.(this.link) ?? null) : null;
    if (other === this.linked) return;
    this.unlink?.();
    this.linked = other;
    if (!other) return;
    const refresh = () => this.requestUpdate();
    other.addEventListener('war-change', refresh);
    this.unlink = () => other.removeEventListener('war-change', refresh);
  }

  private linkMessage(): string {
    const other = this.linked as WarNumericTextBox | null;
    const mine = this.value;
    if (!this.dependsOn || !other || mine === null || other.value === null)
      return '';
    const theirs = other.value;
    const ok = {
      gt: mine > theirs,
      gte: mine >= theirs,
      lt: mine < theirs,
      lte: mine <= theirs,
      eq: mine === theirs,
    }[this.dependsOn];
    return ok
      ? ''
      : this.text(
          'link',
          `Must be ${this.dependsOn} ${other.label || this.link}.`,
        );
  }

  /** Every failing check of this field, for form-level summaries. */
  get errors(): { name: string; message: string }[] {
    const message = this.validationMessage();
    return message ? [{ name: this.name || this.label, message }] : [];
  }

  /** Moves focus to this field when it is invalid; returns whether it did. */
  focusFirstError(): boolean {
    if (!this.invalid) return false;
    this.focus();
    return true;
  }

  private suggestionList(): number[] {
    const limit = Math.max(1, this.maxPoints);
    const range =
      /^\s*(-?\d+(?:\.\d+)?)\s*\.\.\s*(-?\d+(?:\.\d+)?)(?:\s*\.\.\s*(\d+(?:\.\d+)?))?\s*$/.exec(
        this.suggestions,
      );
    let list: number[] = [];
    if (range) {
      const from = Number(range[1]);
      const to = Number(range[2]);
      const by = Number(range[3] ?? 1) || 1;
      const count = Math.floor((to - from) / by) + 1;
      const every = Math.max(1, Math.ceil(count / limit));
      for (let n = 0; n < count && list.length < limit; n += every)
        list.push(Number((from + n * by).toPrecision(15)));
    } else {
      list = this.suggestions
        .split(',')
        .map((item) => Number(item.trim()))
        .filter((n) => Number.isFinite(n))
        .slice(0, limit);
    }
    return this.history
      ? [...new Set([...this.recent, ...list])].slice(0, limit)
      : list;
  }

  protected override firstUpdated(): void {
    if (this.value === null && this.defaultValue !== null)
      this.value = this.defaultValue;
    this.restore();
    this.initialValue = this.value;
    this.dirty = false;
  }

  override focus(options?: FocusOptions): void {
    this.shadowRoot?.querySelector('input')?.focus(options);
  }

  /** Theme in effect: the theme property, else the nearest data-theme ancestor, else auto. */
  get effectiveTheme(): string {
    return (
      this.theme ||
      this.closest('[data-theme]')?.getAttribute('data-theme') ||
      'auto'
    );
  }

  /** All tokens in effect: brand-derived first, then the tokens property. */
  get activeTokens(): Record<string, string> {
    const scale = this.colorScale
      ? scaleRatio(
          this.value,
          this.min,
          this.max,
          this.colorScale === 'diverging',
        )
      : 0;
    const diverging =
      this.colorScale === 'diverging' &&
      this.value !== null &&
      typeof this.min === 'number' &&
      typeof this.max === 'number' &&
      this.value < (this.min + this.max) / 2;
    return {
      ...(this.brand ? createNumericTheme(this.brand) : {}),
      ...(this.colorScale
        ? {
            'scale-color': `var(--war-color-${diverging ? 'danger' : this.colorScale === 'diverging' ? 'success' : this.palette}, Highlight)`,
            'scale-mix': `${Math.round(scale * 35)}%`,
          }
        : {}),
      ...(this.fontScale !== 1 ? { 'font-scale': String(this.fontScale) } : {}),
      ...this.tokens,
    };
  }

  /** CSS text of the tokens in effect for this field. */
  exportTokens(selector = ':root'): string {
    return exportNumericTokens(this.activeTokens, selector);
  }

  /** CSS text of every token with its default, for a stylesheet. */
  static exportTokens(selector = ':root'): string {
    return exportNumericTokens({}, selector);
  }

  private get stateName(): string {
    return this.disabled
      ? 'disabled'
      : this.readonly || this.plaintext
        ? 'readonly'
        : this.invalid
          ? 'invalid'
          : this.warning
            ? 'warning'
            : this.focused
              ? 'focused'
              : 'idle';
  }

  protected override updated(): void {
    if (this.perf) {
      const duration = performance.now() - this.renderStart;
      this.perfStats.renders++;
      this.perfStats.last = duration;
      if (duration > this.renderBudget) {
        this.perfStats.over++;
        this.emit('perf', { duration, budget: this.renderBudget });
      }
    }
    applyNumericTokens(this, this.activeTokens, this.appliedTokens);
    this.setAttribute('data-effective-theme', this.effectiveTheme);
    this.setAttribute('data-state', this.stateName);
    const states = this.internals?.states;
    if (states) {
      for (const name of [
        'invalid',
        'warning',
        'focused',
        'dirty',
        'touched',
      ] as const) {
        const on = this[name];
        try {
          if (on) states.add(name);
          else states.delete(name);
        } catch {
          // Custom states are not supported by this browser.
        }
      }
    }
    this.watchLink();
    this.watchFormula();
    this.watchPair();
    this.syncForm();
    this.internals?.setValidity?.(
      this.invalid ? { customError: true } : {},
      this.validationMessage() || undefined,
    );
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const sync = () => {
      this.forcedColors = matches('(forced-colors: active)');
      this.requestUpdate();
    };
    this.stopMedia = [
      watchMedia('(forced-colors: active)', sync),
      watchMedia('(pointer: coarse)', sync),
      watchMedia('(prefers-reduced-motion: reduce)', sync),
    ];
    sync();
    this.destroyed = false;
    this.requestUpdate();
    this.stopSize = watchWidth(this, (width) => {
      this.compact = this.minSize > 0 && width < this.minSize;
    });
  }

  /** Renders measured so far: count, last duration and how many went over the budget. */
  getPerf(): Readonly<{ renders: number; last: number; over: number }> {
    return { ...this.perfStats };
  }

  /** Applies a value from a data stream (named pushUpdate because update is a Lit method) without history or change events; queued while paused. */
  pushUpdate(value: number | null): void {
    if (this.paused) {
      this.queued = { value };
      return;
    }
    this.draft = null;
    this.value = value === null ? null : this.limit(value);
    this.emit('update', { value: this.value });
  }

  /** Holds incoming update() values until resume(). */
  pause(): void {
    this.paused = true;
  }

  /** Applies the latest value queued while paused. */
  resume(): void {
    this.paused = false;
    if (this.queued) {
      const { value } = this.queued;
      this.queued = undefined;
      this.pushUpdate(value);
    }
  }

  /** Releases timers, frames, observers and listeners; the element can be connected again. */
  destroy(): void {
    this.destroyed = true;
    clearTimeout(this.timer);
    clearTimeout(this.asyncTimer);
    cancelAnimationFrame(this.frame);
    this.repeater.stop();
    this.stopMedia.forEach((stop) => stop());
    this.stopMedia = [];
    this.stopSize?.();
    this.stopSize = undefined;
    this.unlink?.();
    this.unformula?.();
    this.unpair?.();
    this.linked = null;
    this.paired = null;
    this.formulaKey = '';
  }

  /** True once destroy() ran and the element has not been connected again. */
  get isDestroyed(): boolean {
    return this.destroyed;
  }

  /** True once a lazily loaded part (expressions) has been loaded. */
  get featuresLoaded(): boolean {
    return this.expression !== undefined;
  }

  private guard<T>(run: () => T, fallback: T): T {
    try {
      return run();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (this.errorState !== message && this.errorQueued !== message) {
        this.errorQueued = message;
        queueMicrotask(() => {
          this.errorState = message;
          this.emit('error', { message });
        });
      }
      return fallback;
    }
  }

  /** Clears a custom-function error and renders again. */
  retry(): void {
    this.errorState = '';
    this.errorQueued = '';
    this.requestUpdate();
  }

  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    if (this.testing) this.events.push({ name: `war-${name}`, detail });
    return super.emit(name, detail, options);
  }

  /** Events fired while testing is on, oldest first. */
  get eventLog(): readonly { name: string; detail: unknown }[] {
    return [...this.events];
  }

  /** Forgets the recorded events. */
  clearEventLog(): void {
    this.events = [];
  }

  /** Small stable summary of what the user sees, for assertions. */
  getState() {
    return {
      value: this.value,
      text: this.draft ?? this.display(this.value),
      state: this.stateName,
      focused: this.focused,
      message: this.validationMessage(),
    };
  }

  /** Timestamped changes, using the clock option when given. */
  get changes(): readonly {
    from: number | null;
    to: number | null;
    at: number;
  }[] {
    return [...this.log];
  }

  /** Named configurations used for visual regression and documentation. */
  static readonly referenceStates = numericReferenceStates;

  /** Configuration problems of this field, in plain language; empty when healthy. */
  diagnostics(): string[] {
    return diagnose(this);
  }

  override disconnectedCallback(): void {
    this.destroy();
    clearTimeout(this.timer);
    this.repeater.stop();
    cancelAnimationFrame(this.frame);
    clearTimeout(this.asyncTimer);
    this.unlink?.();
    this.unformula?.();
    this.unpair?.();
    this.formulaKey = '';
    this.paired = null;
    this.linked = null;
    super.disconnectedCallback();
  }

  private text(key: string, fallback: string): string {
    const message = this.messages?.[key] ?? fallback;
    return this.pseudoLocale ? pseudoLocalize(message) : message;
  }

  /** Locale used for formatting; a fixed locale keeps output the same on every machine. */
  get activeLocale(): string | undefined {
    return this.locale || (this.fixedLocale ? 'en-US' : undefined);
  }

  /** The value as an application model, through the adapter (the number itself without one). */
  get model(): unknown {
    return this.adapter ? this.adapter.toModel(this.value) : this.value;
  }

  set model(model: unknown) {
    this.setValue(
      this.adapter
        ? this.adapter.fromModel(model)
        : typeof model === 'number'
          ? model
          : null,
    );
  }

  /** The value as a number, NaN when empty, like a native number input. */
  get valueAsNumber(): number {
    return this.value ?? Number.NaN;
  }

  set valueAsNumber(value: number) {
    this.setValue(Number.isNaN(value) ? null : value);
  }

  /** Sets a custom error message; an empty text clears it. */
  setCustomValidity(message: string): void {
    this.error = message;
  }

  /** Whether the value is valid; fires a cancelable invalid event when it is not. */
  checkValidity(): boolean {
    const ok = this.validate();
    if (!ok) this.dispatchEvent(new Event('invalid', { cancelable: true }));
    return ok;
  }

  /** Like checkValidity, and moves focus to the field when it is invalid. */
  reportValidity(): boolean {
    const ok = this.checkValidity();
    if (!ok) this.focus();
    return ok;
  }

  /** Defines this component under another tag, for micro-frontends and namespaced pages. */
  static registerAs(tag: string): string {
    if (!customElements.get(tag))
      customElements.define(tag, class extends WarNumericTextBox {});
    return tag;
  }

  /** Defines this component as `<prefix>-numeric-text-box`. */
  static registerWithPrefix(prefix: string): string {
    return WarNumericTextBox.registerAs(`${prefix}-numeric-text-box`);
  }

  override addEventListener<K extends keyof WarNumericEventMap>(
    type: K,
    listener: (this: WarNumericTextBox, event: WarNumericEventMap[K]) => void,
    options?: boolean | AddEventListenerOptions,
  ): void;
  override addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
  override addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void {
    super.addEventListener(type, listener, options);
  }

  /** Sorts numbers by value, so abbreviated or localized labels stay in order. */
  sortValues(values: readonly number[]): number[] {
    return [...values].sort((a, b) => a - b);
  }

  /** Validity flags of the current value, in the shape of ValidityState. */
  get validity() {
    const value = this.value;
    return {
      valueMissing: this.required && value === null,
      badInput: this.badInput,
      rangeUnderflow:
        value !== null && typeof this.min === 'number' && value < this.min,
      rangeOverflow:
        value !== null && typeof this.max === 'number' && value > this.max,
      customError: this.customMessage() !== '',
    };
  }

  protected customMessage(): string {
    if (this.error) return this.error;
    for (const validator of this.validators ?? []) {
      const result = this.guard(() => validator(this.value), null);
      if (result) return result;
    }
    return this.asyncError || this.linkMessage();
  }

  private validationMessage(): string {
    const v = this.validity;
    if (v.valueMissing) return this.text('required', 'A value is required.');
    if (v.badInput) return this.text('badInput', 'Enter a valid number.');
    if (v.rangeUnderflow)
      return this.text('rangeUnderflow', `Must be at least ${this.min}.`);
    if (v.rangeOverflow)
      return this.text('rangeOverflow', `Must be at most ${this.max}.`);
    return this.customMessage();
  }

  private warningMessage(): string {
    const value = this.value;
    if (value === null) return '';
    if (typeof this.warnAbove === 'number' && value > this.warnAbove)
      return this.text('warnAbove', `Above ${this.warnAbove}.`);
    if (typeof this.warnBelow === 'number' && value < this.warnBelow)
      return this.text('warnBelow', `Below ${this.warnBelow}.`);
    return '';
  }

  /** Runs validation and returns whether the value is valid. */
  validate(): boolean {
    this.requestUpdate();
    return this.validationMessage() === '';
  }

  /** Message of the first failing check, or an empty string. */
  get validationText(): string {
    return this.validationMessage();
  }

  /** Text sent when the surrounding form is submitted, per submitFormat. */
  get formValue(): string {
    const value = this.value;
    if (value === null) return '';
    if (this.submitFormat === 'display') return this.display(value);
    if (this.submitFormat === 'minor')
      return String(Math.round(value * 10 ** (this.decimals ?? 2)));
    return this.exact ?? String(value);
  }

  private count(key: keyof NumericStats): void {
    if (this.interaction) this.counts[key]++;
  }

  /** Local usage counters, kept only in memory and never sent anywhere. */
  getStats(): Readonly<NumericStats> {
    return { ...this.counts };
  }

  /** Zeroes the usage counters. */
  resetStats(): void {
    for (const key of Object.keys(this.counts) as (keyof typeof this.counts)[])
      this.counts[key] = 0;
  }

  private save(draft?: string | null): void {
    if (!this.persistKey) return;
    try {
      localStorage.setItem(
        this.persistKey,
        JSON.stringify({
          value: this.value,
          draft: draft === undefined ? this.draft : draft,
        }),
      );
    } catch {
      // Storage is unavailable: nothing is kept.
    }
  }

  private restore(): void {
    if (!this.persistKey) return;
    try {
      const saved = JSON.parse(
        localStorage.getItem(this.persistKey) ?? 'null',
      ) as {
        value: number | null;
        draft: string | null;
      } | null;
      if (!saved) return;
      this.value = saved.value;
      this.draft = saved.draft;
    } catch {
      // Unreadable data is ignored.
    }
  }

  /** Forgets the saved value and draft. */
  forget(): void {
    if (this.persistKey) localStorage.removeItem(this.persistKey);
  }

  private watchFormula(): void {
    const key = `${this.formula}|${this.linkedFields}`;
    if (key === this.formulaKey) return;
    this.unformula?.();
    this.formulaKey = key;
    if (!this.formula) return;
    const root = this.getRootNode() as Document | ShadowRoot;
    const ids = this.linkedFields
      .split(',')
      .map((id) => id.trim())
      .filter(Boolean);
    const sources = ids
      .map((id) => root.getElementById?.(id))
      .filter((node): node is HTMLElement => !!node);
    const run = () => {
      void this.loadFeatures().then(() => {
        const variables: Record<string, number> = {};
        for (const node of sources) {
          const other = (node as unknown as Partial<WarNumericTextBox>).value;
          variables[node.id.replace(/\W/g, '_')] =
            typeof other === 'number' ? other : 0;
        }
        const result = this.expression?.(this.formula, variables) ?? null;
        if (result !== this.value) {
          this.value = result;
          this.emit<WarNumericChangeDetail>('change', { value: result });
        }
      });
    };
    for (const node of sources) node.addEventListener('war-change', run);
    this.unformula = () =>
      sources.forEach((node) => node.removeEventListener('war-change', run));
    run();
  }

  private watchPair(): void {
    const root = this.getRootNode() as Document | ShadowRoot;
    const other = this.pairWith
      ? (root.getElementById?.(this.pairWith) ?? null)
      : null;
    if (other === this.paired) return;
    this.unpair?.();
    this.paired = other;
    if (!other) return;
    const follow = () =>
      this.setValue(Number((other as HTMLInputElement).value));
    other.addEventListener('input', follow);
    this.unpair = () => other.removeEventListener('input', follow);
    this.pushPair();
  }

  private pushPair(): void {
    const other = this.paired as HTMLInputElement | null;
    if (other && this.value !== null && Number(other.value) !== this.value)
      other.value = String(this.value);
  }

  /** The value in another currency or unit, using the given rates; null when it cannot be converted. */
  get convertedValue(): number | null {
    const from = this.format === 'unit' ? this.unit : this.currency;
    const rates = this.rates;
    const a = rates?.[from];
    const b = rates?.[this.convertTo];
    if (this.value === null || !a || !b) return null;
    return Number(((this.value / a) * b).toPrecision(12));
  }

  private convertedText(): string {
    const converted = this.convertedValue;
    if (converted === null) return '';
    try {
      return (
        new Intl.NumberFormat(this.activeLocale, {
          ...(this.format === 'currency'
            ? { style: 'currency', currency: this.convertTo }
            : { maximumFractionDigits: 6 }),
        }).format(converted) +
        (this.format === 'currency' ? '' : ` ${this.convertTo}`)
      );
    } catch {
      return `${converted} ${this.convertTo}`;
    }
  }

  private static readonly definitionKeys = [
    'value',
    'exact',
    'valueType',
    'min',
    'max',
    'step',
    'integer',
    'decimals',
    'roundingMode',
    'clamp',
    'allowNegative',
    'allowedValues',
    'locale',
    'format',
    'currency',
    'currencyDisplay',
    'unit',
    'unitDisplay',
    'notation',
    'numberingSystem',
    'prefix',
    'suffix',
    'label',
    'description',
    'placeholder',
    'required',
    'warnAbove',
    'warnBelow',
    'hint',
    'size',
    'align',
    'tabularNums',
    'submitFormat',
    'convertTo',
    'rates',
  ] as const;

  /** Plain JSON description of the field, the same on server and client. */
  toDefinition(): Record<string, unknown> {
    const definition: Record<string, unknown> = {};
    for (const key of WarNumericTextBox.definitionKeys) {
      const item = this[key];
      if (item !== undefined) definition[key] = item;
    }
    return definition;
  }

  /** Applies a definition made by toDefinition; unknown keys are ignored. */
  fromDefinition(definition: Record<string, unknown>): this {
    for (const key of WarNumericTextBox.definitionKeys)
      if (key in definition) Object.assign(this, { [key]: definition[key] });
    return this;
  }

  /** Snapshot of the field for tests and bug reports. */
  getDiagnostics() {
    return {
      value: this.value,
      exact: this.exact,
      draft: this.draft,
      text: this.draft ?? this.display(this.value),
      message: this.validationMessage(),
      invalid: this.invalid,
      warning: this.warning,
      dirty: this.dirty,
      touched: this.touched,
      focused: this.focused,
      definition: this.toDefinition(),
      stats: this.getStats(),
    };
  }

  private syncForm(): void {
    const off = this.disabled || this.formDisabled || this.value === null;
    this.internals?.setFormValue?.(off ? null : this.formValue);
  }

  formResetCallback(): void {
    this.draft = null;
    this.value = this.initialValue;
    this.requestUpdate();
  }

  formDisabledCallback(disabled: boolean): void {
    this.formDisabled = disabled;
    this.requestUpdate();
  }

  protected separators(): { decimal: string; group: string } {
    return separators(this);
  }

  protected limit(value: number): number {
    return limitValue(this, value);
  }

  private hooks(): NumericHooks {
    return {
      guard: (run, fallback) => this.guard(run, fallback),
      expression: this.expression,
    };
  }

  /** Reads typed text into a number using the locale; null when it is not a number. */
  parse(input: string): number | null {
    return parseText(this, this.hooks(), input);
  }

  protected editText(value: number | null): string {
    return editText(this, value);
  }

  /** Formats a number the way the field shows it when it is not focused. */
  display(value: number | null): string {
    return displayValue(this, this.hooks(), value);
  }

  private change(value: number | null, history = true): void {
    this.draft = null;
    this.badInput = false;
    this.requestUpdate();
    if (value === this.value) return;
    if (this.controlled) {
      this.emit<WarNumericChangeDetail>('change', { value });
      return;
    }
    if (value === null) this.exact = null;
    if (history) {
      this.past.push(this.value);
      this.future = [];
    }
    this.value = value;
    if (value !== null && this.history)
      this.recent = [value, ...this.recent.filter((n) => n !== value)].slice(
        0,
        10,
      );
    this.log.push({
      from: this.past.at(-1) ?? null,
      to: value,
      at: this.now(),
    });
    if (this.log.length > 20) this.log.shift();
    if (this.announce)
      this.notice = this.text(
        'announce',
        `Value ${this.display(value) || 'cleared'}`,
      );
    this.syncForm();
    this.count('changes');
    this.save();
    this.pushPair();
    this.emit<WarNumericChangeDetail>(
      'change',
      this.exact === null ? { value } : { value, exact: this.exact },
    );
  }

  private commit(): void {
    if (this.draft === null || this.disabled || this.readonly) return;
    clearTimeout(this.timer);
    const text = this.draft.trim();
    this.count('commits');
    if (!text) {
      this.change(null);
      this.emit<WarNumericChangeDetail>('commit', { value: this.value });
      return;
    }
    const parsed = this.parse(text);
    if (parsed === null || !Number.isFinite(parsed)) {
      this.draft = null;
      this.badInput = !(this.allowIntermediate && /^[+-]?[.,]?$/.test(text));
      this.requestUpdate();
    } else {
      const next = this.limit(parsed);
      if (this.valueType !== 'number') {
        const digits = exactDecimal(
          text,
          this.separators().decimal,
          this.valueType === 'bigint',
        );
        if (digits === null && this.valueType === 'bigint') {
          this.draft = null;
          this.badInput = true;
          this.requestUpdate();
          this.emit<WarNumericChangeDetail>('commit', { value: this.value });
          return;
        }
        this.exact =
          digits !== null && next === parsed && !this.prefix && !this.suffix
            ? digits
            : String(next);
      }
      if (next !== parsed)
        this.notice = this.text('corrected', `Adjusted to ${next}.`);
      this.change(next);
    }
    this.emit<WarNumericChangeDetail>('commit', { value: this.value });
  }

  /** Sets the value through the same correction rules as typing. */
  setValue(value: number | null): void {
    if (this.disabled || this.readonly) return;
    this.change(
      value === null || !Number.isFinite(value) ? null : this.limit(value),
    );
  }

  /** Empties the field. */
  clear(): void {
    if (this.disabled || this.readonly) return;
    this.change(null);
    this.focus();
  }

  /** Restores the initial value. */
  reset(): void {
    this.formResetCallback();
  }

  /** Reverts the last committed change. */
  undo(): void {
    if (!this.past.length) return;
    this.count('undos');
    this.future.push(this.value);
    this.change(this.past.pop() ?? null, false);
  }

  /** Re-applies the last reverted change. */
  redo(): void {
    if (!this.future.length) return;
    this.past.push(this.value);
    this.change(this.future.pop() ?? null, false);
  }

  /** Moves the value by a number of steps; an empty field starts at zero. */
  stepBy(count: number): void {
    if (this.disabled || this.readonly || this.plaintext) return;
    this.commit();
    this.count('steps');
    const step = this.step > 0 ? this.step : 1;
    const decimals =
      String(Number((count * step).toPrecision(12))).split('.')[1]?.length ?? 0;
    const current = this.value ?? 0;
    const places = Math.max(
      decimals,
      String(current).split('.')[1]?.length ?? 0,
    );
    const next = this.value === null ? 0 : current + count * step;
    this.change(this.limit(Number(next.toFixed(Math.min(places, 20)))));
  }

  private liveInput(text: string): void {
    this.emit<WarNumericChangeDetail>('input', { value: this.parse(text) });
    if (!this.liveUpdate) return;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      const parsed = this.parse(text);
      if (parsed === null || !Number.isFinite(parsed) || parsed === this.value)
        return;
      this.keepDraft = true;
      this.value = parsed;
      this.emit<WarNumericChangeDetail>('change', { value: parsed });
    }, this.debounce);
  }

  private readonly handlePaste = (event: ClipboardEvent): void => {
    if (this.disabled || this.readonly || this.plaintext) return;
    if (!this.paste) {
      event.preventDefault();
      return;
    }
    if (this.pasteMode === 'plain') return;
    const raw = event.clipboardData?.getData('text') ?? '';
    const cleaned =
      this.pasteMode === 'digits' ? raw.replace(/[^\d.,\-+]/g, '') : raw.trim();
    event.preventDefault();
    if (this.parse(cleaned) === null) {
      this.notice = this.text('rejected', `"${raw}" is not a number.`);
      return;
    }
    this.count('pastes');
    this.draft = cleaned;
    this.commit();
  };

  private readonly handleKey = (event: KeyboardEvent): void => {
    if (event.isComposing) return;
    if ((event.ctrlKey || event.metaKey) && !event.altKey) {
      const key = event.key.toLowerCase();
      if (key === 'z' || key === 'y') {
        event.preventDefault();
        if (key === 'y' || event.shiftKey) this.redo();
        else this.undo();
      }
      return;
    }
    if (
      this.keyboardAlternatives &&
      (event.shiftKey || event.altKey) &&
      (event.key === 'ArrowUp' || event.key === 'ArrowDown')
    ) {
      event.preventDefault();
      const size = event.shiftKey ? 10 : 0.1;
      this.stepBy(event.key === 'ArrowUp' ? size : -size);
      return;
    }
    if (event.altKey) return;
    if (this.filterKeys && event.key.length === 1) {
      const { decimal } = this.separators();
      const extra = this.shortcuts ? 'kmbKMB' : '';
      const allowed = `0123456789-+.,${decimal}${extra}%${this.prefix}${this.suffix} `;
      const point =
        (event.key === '.' || event.key === ',' || event.key === decimal) &&
        this.integer;
      if (!allowed.includes(event.key) || point) {
        event.preventDefault();
        this.count('rejected');
        this.notice = this.text('rejected', `"${event.key}" is not allowed.`);
        return;
      }
    }
    const steps: Record<string, number> = {
      ArrowUp: 1,
      ArrowDown: -1,
      PageUp: 10,
      PageDown: -10,
    };
    const count = steps[event.key];
    if (count) {
      event.preventDefault();
      this.stepBy(count);
    } else if (this.cell && (event.key === 'Enter' || event.key === 'Tab')) {
      this.commit();
      const direction =
        event.key === 'Enter'
          ? event.shiftKey
            ? 'up'
            : 'down'
          : event.shiftKey
            ? 'previous'
            : 'next';
      if (event.key === 'Enter') event.preventDefault();
      this.emit('cell-move', { direction, value: this.value });
    } else if (event.key === 'Enter') {
      this.commit();
      this.internals?.form?.requestSubmit();
    } else if (event.key === 'Escape') {
      this.draft = null;
      this.requestUpdate();
    } else if (event.key === 'Home' || event.key === 'End') {
      const bound = event.key === 'Home' ? this.min : this.max;
      if (typeof bound !== 'number' || this.disabled || this.readonly) return;
      event.preventDefault();
      this.change(bound);
    }
  };

  private hasSuggestions(): boolean {
    return this.suggestions !== '' || (this.history && this.recent.length > 0);
  }

  private renderRange() {
    const { min, max, value } = this;
    if (
      !(this.rangeBar || this.rangeBarEditable) ||
      typeof min !== 'number' ||
      typeof max !== 'number' ||
      max <= min
    )
      return nothing;
    const ratio = Math.min(
      1,
      Math.max(0, ((value ?? min) - min) / (max - min)),
    );
    if (this.rangeBarEditable)
      return html`<input
        type="range"
        part="range"
        class="range"
        tabindex="-1"
        aria-hidden="true"
        min=${min}
        max=${max}
        step=${this.step || 1}
        .value=${String(value ?? min)}
        ?disabled=${this.disabled || this.readonly}
        @input=${(event: Event) =>
          this.setValue(
            Number((event.currentTarget as HTMLInputElement).value),
          )}
      />`;
    return html`<div part="range-bar" class="bar" aria-hidden="true">
      <div
        class="fill"
        style=${styleMap({ inlineSize: `${ratio * 100}%` })}
      ></div>
    </div>`;
  }

  private spinner(direction: 1 | -1) {
    const up = direction === 1;
    const stacked = this.spinnerStyle === 'stacked';
    return html`<button
      type="button"
      part="spinner spinner-${up ? 'up' : 'down'}"
      data-testid="numeric-${up ? 'up' : 'down'}"
      tabindex="-1"
      aria-label=${up ? this.text('increase', 'Increase') : this.text('decrease', 'Decrease')}
      @mousedown=${(e: Event) => e.preventDefault()}
      @click=${() => !this.repeat && this.stepBy(direction)}
      @pointerdown=${() => this.repeat && this.repeater.start(direction)}
      @pointerup=${() => this.repeater.stop()}
      @pointerleave=${() => this.repeater.stop()}
      @pointercancel=${() => this.repeater.stop()}
    >
      ${stacked ? (up ? html`▲` : html`▼`) : up ? html`+` : html`&minus;`}
    </button>`;
  }

  private captionText(): string {
    const range =
      this.showRange &&
      typeof this.min === 'number' &&
      typeof this.max === 'number'
        ? `${this.display(this.min)} – ${this.display(this.max)}`
        : '';
    return [this.caption, range].filter(Boolean).join(' · ');
  }

  override render() {
    const text =
      this.draft ??
      (this.shown !== null
        ? this.display(this.shown)
        : this.focused
          ? this.editText(this.value)
          : this.display(this.value));
    const message = this.validationMessage();
    const warn = this.warningMessage();
    const failure = this.errorState
      ? this.text('failure', `Something went wrong: ${this.errorState}`)
      : '';
    const note = failure || message || warn || this.hint;
    const noteKind = message || failure ? 'error' : warn ? 'warning' : 'hint';
    const canEdit = !this.disabled && !this.readonly && !this.plaintext;
    const canSpin = this.showSpinners && canEdit;
    const mode = this.inputMode || (this.integer ? 'numeric' : 'decimal');
    const raised = this.focused || this.value !== null || this.draft !== null;
    const width =
      this.digits > 0
        ? { inlineSize: `calc(${this.digits}ch + 1.4em)` }
        : this.width === 'content'
          ? { inlineSize: `calc(${Math.max(text.length, 1)}ch + 1.4em)` }
          : undefined;
    const caption = this.captionText();
    return html`
      ${
        this.label
          ? html`<label
              for="field"
              part="label"
              class=${this.labelPosition === 'floating' && !raised ? 'low' : ''}
              >${this.label}</label
            >`
          : nothing
      }
      <div class="row" part="row">
        ${canSpin && this.spinnerStyle === 'split' ? this.spinner(-1) : nothing}
        <slot name="start" part="adornment-start">${this.startAdornment}</slot>
        <input
          id="field"
          data-testid="numeric-input"
          part="input"
          type="text"
          role="spinbutton"
          inputmode=${mode}
          enterkeyhint=${ifDefined(this.enterKeyHint || undefined)}
          placeholder=${ifDefined(this.placeholder || undefined)}
          autocomplete="off"
          dir=${ifDefined(this.bidi || undefined)}
          style=${styleMap({
            ...width,
            ...(this.writingMode ? { writingMode: this.writingMode } : {}),
            ...(this.lineHeight ? { lineHeight: String(this.lineHeight) } : {}),
          })}
          list=${ifDefined(this.hasSuggestions() ? 'suggestions' : undefined)}
          aria-busy=${ifDefined(this.pending || this.loading ? 'true' : undefined)}
          @paste=${this.handlePaste}
          .value=${live(text)}
          ?disabled=${this.disabled || this.formDisabled}
          ?readonly=${this.readonly || this.plaintext || this.loading}
          ?required=${this.required}
          aria-label=${ifDefined(this.accessibleName || undefined)}
          aria-invalid=${ifDefined(message ? 'true' : undefined)}
          aria-describedby=${ifDefined([note || this.description ? 'description' : '', this.tooltip || this.querySelector('[slot="tooltip"]') ? 'tip' : ''].filter(Boolean).join(' ') || undefined)}
          aria-valuemin=${ifDefined(this.min)}
          aria-valuemax=${ifDefined(this.max)}
          aria-valuenow=${ifDefined(this.value ?? undefined)}
          aria-valuetext=${ifDefined(this.valueText())}
          aria-posinset=${ifDefined(this.posInSet)}
          aria-setsize=${ifDefined(this.setSize)}
          @input=${(event: Event) => {
            // Native input events stay internal; consumers read war-change.
            this.badInput = false;
            this.notice = '';
            this.draft = (event.currentTarget as HTMLInputElement).value;
            this.save();
            this.liveInput(this.draft);
          }}
          @focus=${(event: FocusEvent) => {
            const field = event.currentTarget as HTMLInputElement;
            // Tabbing in selects all; swapping to the edit text would lose it.
            const all =
              field.value !== '' &&
              field.selectionStart === 0 &&
              field.selectionEnd === field.value.length;
            this.focused = true;
            // Swap now, so a selection made right after focus() survives.
            this.performUpdate();
            if (all) field.select();
            if (this.selectOnFocus || this.cell)
              setTimeout(() => field.select(), 0);
          }}
          @blur=${() => {
            this.commit();
            this.focused = false;
            this.touched = true;
          }}
          @wheel=${(event: WheelEvent) => {
            if (!this.wheel || !this.focused || !canEdit) return;
            event.preventDefault();
            this.stepBy(event.deltaY < 0 ? 1 : -1);
          }}
          @keydown=${this.handleKey}
        />
        <slot name="end" part="adornment-end">${this.endAdornment}</slot>
        ${
          this.clearable && canEdit && this.value !== null
            ? html`<button
                type="button"
                part="clear"
                tabindex="-1"
                aria-label=${this.text('clear', 'Clear')}
                @mousedown=${(e: Event) => e.preventDefault()}
                @click=${() => this.clear()}
              >
                &times;
              </button>`
            : nothing
        }
        ${
          this.loading
            ? html`<span
                part="loading"
                class="loading"
                aria-hidden="true"
              ></span>`
            : nothing
        }
        ${
          this.showValid && this.valid
            ? html`<span part="valid" class="valid" aria-hidden="true"
                >&check;</span
              >`
            : nothing
        }
        ${
          canSpin && this.spinnerStyle === 'split'
            ? this.spinner(1)
            : canSpin
              ? html`<span class="spin" part="spinners"
                  >${
                    this.spinnerStyle === 'stacked'
                      ? html`${this.spinner(1)}${this.spinner(-1)}`
                      : html`${this.spinner(-1)}${this.spinner(1)}`
                  }</span
                >`
              : nothing
        }
      </div>
      ${
        caption
          ? html`<div part="caption" class="caption">
              <slot name="caption">${caption}</slot>
            </div>`
          : nothing
      }
      ${
        this.value === null && !this.focused && this.draft === null
          ? html`<div part="empty" class="empty">
              <slot name="empty">${this.emptyContent}</slot>
            </div>`
          : nothing
      }
      ${this.renderRange()}
      ${
        this.convertTo && this.convertedValue !== null
          ? html`<div part="converted" class="converted">
              &asymp; ${this.convertedText()}
            </div>`
          : nothing
      }
      ${
        this.hasSuggestions()
          ? html`<datalist id="suggestions">
              ${this.suggestionList().map(
                (n) =>
                  html`<option value=${this.editText(n)}>
                    ${this.display(n)}
                  </option>`,
              )}
            </datalist>`
          : nothing
      }
      ${
        note || this.description
          ? html`<div
              id="description"
              part="description"
              class="note ${noteKind}"
              role=${message ? 'alert' : 'note'}
            >
              ${note || this.description}
            </div>`
          : nothing
      }
      ${
        this.tooltip || this.querySelector('[slot="tooltip"]')
          ? html`<div
              id="tip"
              part="tooltip"
              class="tip"
              role="tooltip"
              ?hidden=${!(this.hovered || (this.focused && this.showOnFocus))}
            >
              <slot name="tooltip">${this.tooltip}</slot>
            </div>`
          : nothing
      }
      <div
        class="live"
        role=${this.announceLevel === 'assertive' ? 'alert' : 'status'}
        aria-live=${this.announceLevel}
      >
        ${this.notice}
      </div>
    `;
  }
}

defineWarElement('numeric-text-box', WarNumericTextBox);
