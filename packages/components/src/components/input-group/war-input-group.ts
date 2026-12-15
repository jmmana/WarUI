import { html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import {
  countries,
  defaultRules,
  formatColor,
  formatPhone,
  parseColor,
  patterns,
  phoneValid,
  pseudo,
  toE164,
  type WarInputGroupAddon,
  type WarInputGroupMenuItem,
  type WarInputGroupPart,
  type WarInputGroupPatternDefinition,
  type WarInputGroupRule,
  type WarInputGroupSuggestion,
  type WarInputGroupToggle,
  type WarInputGroupValues,
} from './input-group-model.js';
import { inputGroupStyles } from './input-group-styles.js';
import { en as inputGroupEnglish } from '@warlockcode/warui-core/i18n/messages/input-group';
import { registerMessages } from '../../base/messages.js';

registerMessages('input-group', 'en', inputGroupEnglish);

export type WarInputGroupStatus =
  'none' | 'error' | 'warning' | 'success' | 'info';
export type WarInputGroupValidator = (
  value: string,
  values: WarInputGroupValues,
) => string;
export type WarInputGroupTransform = (value: string, part: string) => string;
export type WarInputGroupSource = 'user' | 'api' | 'reset';
export interface WarInputGroupChangeDetail {
  value: string;
  values: WarInputGroupValues;
  part: string;
  source: WarInputGroupSource;
}
export interface WarInputGroupActionDetail {
  action: string;
  value: string;
  values: WarInputGroupValues;
}
export interface WarInputGroupState {
  value: string;
  values: WarInputGroupValues;
  status: WarInputGroupStatus;
  dirty: boolean;
  touched: boolean;
  loading: boolean;
  errors: WarInputGroupValues;
  tags: string[];
  filters: string[];
}
export interface WarInputGroupSchema {
  label?: string;
  prefix?: string;
  suffix?: string;
  fields: readonly WarInputGroupPart[];
}

const baseTag = ['war', 'input', 'group'].join('-');

/**
 * Joins inputs, addons, buttons and menus into one field with one value,
 * validation state and form entry.
 * @tag war-input-group
 * @slot start - Custom content at the start of the group.
 * @slot - Extra controls placed after the inputs.
 * @slot end - Custom content at the end of the group.
 * @slot tooltip - Replaces the tooltip text.
 * @slot empty - Replaces the empty tags message.
 * @fires {CustomEvent<WarInputGroupChangeDetail>} war-input - A part is being edited.
 * @fires {CustomEvent<WarInputGroupChangeDetail>} war-change - A value was committed.
 * @fires {CustomEvent<WarInputGroupChangeDetail>} war-part-change - One part changed.
 * @fires {CustomEvent<WarInputGroupActionDetail>} war-before-action - Cancel it to stop an action.
 * @fires {CustomEvent<WarInputGroupActionDetail>} war-action - An action ran.
 * @fires {CustomEvent<{side: string}>} war-icon-click - A clickable icon was used.
 * @fires {CustomEvent<{value: string}>} war-complete - All code boxes are filled.
 * @fires {CustomEvent<{from: string, to: string, valid: boolean}>} war-range-change - A range pair changed.
 * @fires {CustomEvent<{id: string, pressed: boolean}>} war-toggle-change - A toggle changed.
 * @fires {CustomEvent<{locale: string}>} war-locale-change - The `locale` changed.
 * @fires {CustomEvent<{message: string}>} war-error - A handler failed.
 * @csspart label - Group label.
 * @csspart group - The joined box.
 * @csspart addon - Any static addon.
 * @csspart input - Any input or select.
 * @csspart button - Any built-in button.
 * @csspart message - Helper or status text.
 */
export class WarInputGroup extends WarElement {
  static formAssociated = true;

  static override properties = {
    label: {},
    labelPlacement: { attribute: 'label-placement', reflect: true },
    name: { reflect: true },
    inputs: { attribute: false },
    value: { attribute: false },
    values: { attribute: false },
    defaultValue: { attribute: 'default-value' },
    prefixText: { attribute: 'prefix' },
    suffixText: { attribute: 'suffix' },
    prefixIcon: { attribute: 'prefix-icon' },
    suffixIcon: { attribute: 'suffix-icon' },
    iconClickable: { type: Boolean, attribute: 'icon-clickable' },
    addons: { attribute: false },
    addonVariant: { attribute: 'addon-variant', reflect: true },
    addonWidth: { attribute: 'addon-width' },
    addonAlign: { attribute: 'addon-align' },
    focusRing: { attribute: 'focus-ring', reflect: true },
    clearable: { type: Boolean },
    revealable: { type: Boolean },
    counter: { type: Number },
    status: {},
    statusIcon: { type: Boolean, attribute: 'status-icon' },
    message: {},
    helperText: { attribute: 'helper-text' },
    errorText: { attribute: 'error-text' },
    noDividers: { type: Boolean, attribute: 'no-dividers', reflect: true },
    disabled: { type: Boolean, reflect: true },
    readOnly: { type: Boolean, attribute: 'readonly' },
    required: { type: Boolean, reflect: true },
    disabledReason: { attribute: 'disabled-reason' },
    disabledParts: { attribute: false },
    actionLabel: { attribute: 'action-label' },
    loading: { type: Boolean },
    onSubmit: { attribute: false },
    autoAdvance: { type: Boolean, attribute: 'auto-advance' },
    combine: {},
    range: { type: Boolean },
    orientation: { reflect: true },
    overflow: { reflect: true },
    minInputWidth: { attribute: 'min-input-width' },
    gap: {},
    unjoined: { type: Boolean, reflect: true },
    radius: {},
    shape: { reflect: true },
    breakpoint: { type: Number },
    alignItems: { attribute: 'align-items' },
    size: { reflect: true },
    density: { reflect: true },
    width: {},
    block: { type: Boolean, reflect: true },
    keyboardNavigation: {
      type: Boolean,
      attribute: 'keyboard-navigation',
    },
    focusOrder: { attribute: false },
    menuItems: { attribute: false },
    splitButton: { type: Boolean, attribute: 'split-button' },
    rememberLast: { type: Boolean, attribute: 'remember-last' },
    toggles: { attribute: false },
    copyable: { type: Boolean },
    copyFormat: { attribute: 'copy-format' },
    writeClipboard: { attribute: false },
    steppers: { type: Boolean },
    step: { type: Number },
    min: { type: Number },
    max: { type: Number },
    generator: { attribute: false },
    suggestions: { attribute: false },
    recent: { type: Boolean },
    voiceInput: { attribute: false },
    scanner: { attribute: false },
    shortcuts: { attribute: false },
    focusShortcut: { attribute: 'focus-shortcut' },
    confirmActions: { attribute: false },
    confirmMessage: { attribute: 'confirm-message' },
    validators: { attribute: false },
    partErrors: { attribute: false },
    focusOnError: { type: Boolean, attribute: 'focus-on-error' },
    format: { attribute: false },
    parse: { attribute: false },
    debounce: { type: Number },
    throttle: { type: Number },
    pattern: {},
    patternLoader: { attribute: false },
    currencies: { attribute: false },
    units: { attribute: false },
    defaultCountry: { attribute: 'default-country' },
    protocols: { attribute: false },
    rules: { attribute: false },
    filters: { attribute: false },
    separators: {},
    maxTags: { type: Number, attribute: 'max-tags' },
    length: { type: Number },
    colorFormat: { attribute: 'color-format' },
    provider: { attribute: false },
    names: { attribute: false },
    nameTemplate: { attribute: 'name-template' },
    transforms: { attribute: false },
    schema: { attribute: false },
    history: { type: Boolean },
    persistKey: { attribute: 'persist-key' },
    expires: { type: Number },
    controlled: { type: Boolean },
    announceLevel: { attribute: 'announce-level' },
    tooltip: {},
    motion: { reflect: true },
    touchTargets: {
      type: Boolean,
      attribute: 'touch-targets',
      reflect: true,
    },
    theme: { reflect: true },
    brand: {},
    palette: { attribute: false },
    fontScale: { type: Number, attribute: 'font-scale' },
    locale: {},
    numberFormat: { attribute: false },
    dateFormat: { attribute: false },
    calendar: {},
    timeZone: { attribute: 'time-zone' },
    numberingSystem: { attribute: 'numbering-system' },
    currency: {},
    unit: {},
    messages: { attribute: false },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale' },
    writingMode: { attribute: 'writing-mode', reflect: true },
    emptyContent: { attribute: 'empty-content' },
    invalid: { type: Boolean },
    errorState: { attribute: 'error-state' },
    clock: { attribute: false },
    testId: { attribute: 'test-id' },
    showStatesAsText: { type: Boolean, attribute: 'text-alternative' },
    open: { state: true },
    revealed: { state: true },
    narrow: { state: true },
    pending: { state: true },
    options_: { state: true },
    active: { state: true },
    tags: { state: true },
    activeFilters: { state: true },
    outcome: { state: true },
    announcement: { state: true },
    isTouched: { state: true },
  };

  static override styles = [WarElement.styles, inputGroupStyles];

  /** Adds or replaces a named pattern for every group. */
  static registerPattern(
    name: string,
    definition: WarInputGroupPatternDefinition,
  ): void {
    patterns.set(name, definition);
  }

  declare label: string;
  declare labelPlacement: 'outside' | 'inside' | 'floating';
  declare name: string;
  /** Controls inside the group; one text input by default. */
  declare inputs: readonly WarInputGroupPart[] | undefined;
  declare defaultValue: string;
  declare prefixText: string;
  declare suffixText: string;
  declare prefixIcon: string;
  declare suffixIcon: string;
  declare iconClickable: boolean;
  declare addons: readonly WarInputGroupAddon[] | undefined;
  declare addonVariant: 'filled' | 'plain' | 'accent';
  declare addonWidth: string;
  declare addonAlign: 'start' | 'center' | 'end';
  declare focusRing: 'group' | 'control' | 'none';
  declare clearable: boolean;
  declare revealable: boolean;
  /** Maximum length shown by the character counter; `0` hides it. */
  declare counter: number;
  declare status: WarInputGroupStatus;
  declare statusIcon: boolean;
  declare message: string;
  declare helperText: string;
  declare errorText: string;
  declare noDividers: boolean;
  declare disabled: boolean;
  declare readOnly: boolean;
  declare required: boolean;
  declare disabledReason: string;
  declare disabledParts: readonly string[] | undefined;
  /** Label of the main action button. */
  declare actionLabel: string;
  declare loading: boolean;
  declare onSubmit:
    ((values: WarInputGroupValues) => void | Promise<void>) | null;
  declare autoAdvance: boolean;
  /** Text that joins several parts into `value`. */
  declare combine: string;
  declare range: boolean;
  declare orientation: 'horizontal' | 'vertical';
  declare overflow: 'shrink' | 'wrap' | 'hide';
  declare minInputWidth: string;
  declare gap: string;
  declare unjoined: boolean;
  declare radius: string;
  declare shape: 'square' | 'rounded' | 'pill';
  /** Stacks the parts when the element is narrower than this many pixels. */
  declare breakpoint: number;
  declare alignItems: 'stretch' | 'center' | 'baseline';
  declare size: 'sm' | 'md' | 'lg';
  declare density: 'compact' | 'default' | 'comfortable';
  declare width: string;
  declare block: boolean;
  declare keyboardNavigation: boolean;
  declare focusOrder: readonly string[] | undefined;
  declare menuItems: readonly WarInputGroupMenuItem[] | undefined;
  declare splitButton: boolean;
  declare rememberLast: boolean;
  declare toggles: readonly WarInputGroupToggle[] | undefined;
  declare copyable: boolean;
  declare copyFormat: string;
  declare writeClipboard: ((text: string) => Promise<void>) | undefined;
  declare steppers: boolean;
  declare step: number;
  declare min: number | undefined;
  declare max: number | undefined;
  declare generator: (() => string) | undefined;
  declare suggestions:
    | readonly string[]
    | ((query: string) => Promise<readonly string[]>)
    | undefined;
  declare recent: boolean;
  declare voiceInput: (() => Promise<string>) | undefined;
  declare scanner: (() => Promise<string>) | undefined;
  /** Key combinations (`ctrl+k`) mapped to action names. */
  declare shortcuts: Record<string, string> | undefined;
  declare focusShortcut: string;
  declare confirmActions: readonly string[] | undefined;
  declare confirmMessage: string;
  declare validators: Record<string, WarInputGroupValidator> | undefined;
  /** Errors by part, from validation or the server. */
  declare partErrors: WarInputGroupValues | undefined;
  declare focusOnError: boolean;
  declare format: ((values: WarInputGroupValues) => string) | undefined;
  declare parse: ((value: string) => WarInputGroupValues) | undefined;
  declare debounce: number;
  declare throttle: number;
  declare pattern: string;
  /** Loads an unregistered pattern the first time it is used. */
  declare patternLoader:
    ((name: string) => Promise<WarInputGroupPatternDefinition>) | undefined;
  declare currencies: readonly string[] | undefined;
  declare units: readonly string[] | undefined;
  declare defaultCountry: string;
  declare protocols: readonly string[] | undefined;
  declare rules: readonly WarInputGroupRule[] | undefined;
  declare filters: readonly string[] | undefined;
  declare separators: string;
  declare maxTags: number;
  declare length: number;
  declare colorFormat: 'hex' | 'rgb';
  declare provider:
    | ((query: string) => Promise<readonly WarInputGroupSuggestion[]>)
    | undefined;
  declare names: Record<string, string> | undefined;
  /** Form entry names, for example `{name}[{part}]`. */
  declare nameTemplate: string;
  declare transforms: readonly WarInputGroupTransform[] | undefined;
  declare schema: WarInputGroupSchema | undefined;
  declare history: boolean;
  declare persistKey: string;
  /** Milliseconds a persisted draft stays valid; `0` keeps it. */
  declare expires: number;
  /** The host owns the value: edits are reported, not stored. */
  declare controlled: boolean;
  declare announceLevel: 'off' | 'polite' | 'assertive';
  declare tooltip: string;
  declare motion: 'auto' | 'reduce' | 'full';
  declare touchTargets: boolean;
  declare theme: 'auto' | 'light' | 'dark' | 'high-contrast';
  declare brand: string;
  declare palette: readonly string[] | undefined;
  declare fontScale: number;
  declare locale: string;
  declare numberFormat: Intl.NumberFormatOptions | undefined;
  declare dateFormat: Intl.DateTimeFormatOptions | undefined;
  declare calendar: string;
  declare timeZone: string;
  declare numberingSystem: string;
  declare currency: string;
  declare unit: string;
  declare messages: Record<string, string> | undefined;
  declare pseudoLocale: boolean;
  declare writingMode: 'horizontal-tb' | 'vertical-rl';
  declare emptyContent: string;
  declare invalid: boolean;
  declare errorState: string;
  declare clock: (() => number) | undefined;
  declare testId: string;
  declare showStatesAsText: boolean;

  declare private open: '' | 'menu' | 'suggest' | 'confirm';
  declare private revealed: boolean;
  declare private narrow: boolean;
  declare private pending: string;
  declare private options_: readonly WarInputGroupSuggestion[];
  declare private active: number;
  declare tags: string[];
  declare activeFilters: string[];
  declare private outcome: '' | 'done' | 'failed' | 'copied';
  declare private announcement: string;
  declare private isTouched: boolean;

  /** Recent events, newest last, for tests and debugging. */
  readonly eventLog: { type: string; detail: unknown; at: number }[] = [];

  private readonly internals = this.attachInternals?.();
  private readonly localize = new LocalizeController(this);
  private data: WarInputGroupValues = {};
  private initial: WarInputGroupValues = {};
  private undoStack: WarInputGroupValues[] = [];
  private redoStack: WarInputGroupValues[] = [];
  private lastMenu = '';
  private changes: string[] = [];
  private timer?: ReturnType<typeof setTimeout>;
  private lastEmit = 0;
  private resizer?: ResizeObserver;
  private requestId = 0;
  private queued: string[] = [];
  private announceTimer?: ReturnType<typeof setTimeout>;
  private matches_ = 0;
  private recentValues: string[] = [];
  private retried: string = '';
  private renders = 0;
  private lastRenderMs = 0;

  constructor() {
    super();
    Object.assign(this, {
      label: '',
      labelPlacement: 'outside',
      name: '',
      defaultValue: '',
      prefixText: '',
      suffixText: '',
      prefixIcon: '',
      suffixIcon: '',
      iconClickable: false,
      addonVariant: 'filled',
      addonWidth: '',
      addonAlign: 'center',
      focusRing: 'group',
      clearable: false,
      revealable: false,
      counter: 0,
      status: 'none',
      statusIcon: false,
      message: '',
      helperText: '',
      errorText: '',
      noDividers: false,
      disabled: false,
      readOnly: false,
      required: false,
      disabledReason: '',
      actionLabel: '',
      loading: false,
      onSubmit: null,
      autoAdvance: false,
      combine: ' ',
      range: false,
      orientation: 'horizontal',
      overflow: 'shrink',
      minInputWidth: '',
      gap: '',
      unjoined: false,
      radius: '',
      shape: 'rounded',
      breakpoint: 0,
      alignItems: 'stretch',
      size: 'md',
      density: 'default',
      width: '',
      block: false,
      keyboardNavigation: false,
      splitButton: false,
      rememberLast: false,
      copyable: false,
      copyFormat: '{value}',
      steppers: false,
      step: 1,
      recent: false,
      focusShortcut: '',
      confirmMessage: '',
      focusOnError: false,
      debounce: 0,
      throttle: 0,
      pattern: '',
      defaultCountry: 'US',
      separators: ',',
      maxTags: 0,
      length: 6,
      colorFormat: 'hex',
      nameTemplate: '',
      history: false,
      persistKey: '',
      expires: 0,
      controlled: false,
      announceLevel: 'polite',
      tooltip: '',
      motion: 'auto',
      touchTargets: false,
      theme: 'auto',
      brand: '',
      fontScale: 1,
      locale: '',
      calendar: '',
      timeZone: '',
      numberingSystem: '',
      currency: '',
      unit: '',
      pseudoLocale: false,
      writingMode: 'horizontal-tb',
      emptyContent: '',
      invalid: false,
      errorState: '',
      testId: '',
      showStatesAsText: false,
      open: '',
      revealed: false,
      narrow: false,
      pending: '',
      options_: [],
      active: -1,
      tags: [],
      activeFilters: [],
      outcome: '',
      announcement: '',
      isTouched: false,
    } satisfies Partial<Record<string, unknown>>);
  }

  // ---- parts and values ----------------------------------------------------

  /** The controls the group renders, after schema and pattern. */
  get parts(): readonly WarInputGroupPart[] {
    if (this.inputs) return this.inputs;
    if (this.schema) return this.schema.fields;
    if (this.pattern === 'otp')
      return Array.from({ length: this.length }, (_, i) => ({
        name: `d${i + 1}`,
        label: `Digit ${i + 1}`,
        maxLength: 1,
        inputmode: 'numeric',
        autocomplete: i ? 'off' : 'one-time-code',
        width: '2.5rem',
      }));
    const definition = patterns.get(this.pattern);
    if (!definition)
      return [
        {
          name: 'value',
          type: this.revealable ? 'password' : 'text',
        },
      ];
    return definition.parts.map((part) => {
      if (this.pattern === 'currency' && part.name === 'currency') {
        const list = this.currencies ?? this.units;
        return list
          ? {
              ...part,
              options: list.map((v) => ({ value: v, label: v })),
              value: list[0],
            }
          : { ...part, value: this.currency || part.value };
      }
      if (part.name === 'country')
        return { ...part, value: this.defaultCountry };
      if (part.name === 'protocol') {
        const list = this.protocols ?? ['https://', 'http://'];
        return {
          ...part,
          options: list.map((v) => ({ value: v, label: v })),
          value: list[0],
        };
      }
      if (part.name === 'slider' || part.name === 'quantity')
        return { ...part, min: this.min ?? 0, max: this.max ?? 100 };
      return part;
    });
  }

  private partValue(part: WarInputGroupPart): string {
    return this.data[part.name] ?? part.value ?? '';
  }

  /** Value of every part by name. */
  get values(): WarInputGroupValues {
    return Object.fromEntries(
      this.parts.map((part) => [part.name, this.partValue(part)]),
    );
  }

  set values(next: WarInputGroupValues) {
    const old = this.values;
    this.data = { ...this.data, ...next };
    this.requestUpdate('values', old);
  }

  /** The combined value of the group. */
  get value(): string {
    const values = this.values;
    if (this.format) return this.format(values);
    if (this.pattern === 'tags') return this.tags.join(',');
    if (this.pattern === 'otp') return Object.values(values).join('');
    if (this.pattern === 'phone')
      return toE164(values.number ?? '', values.country ?? 'US');
    if (this.pattern === 'url')
      return values.host ? `${values.protocol}${values.host}` : '';
    if (this.pattern === 'date') return values.text ?? '';
    if (this.pattern === 'quantity') return values.quantity ?? '';
    if (this.pattern === 'color') return values.color ?? '';
    return this.parts
      .map((part) => values[part.name] ?? '')
      .filter(Boolean)
      .join(this.combine);
  }

  set value(next: string) {
    const parts = this.parts;
    if (this.pattern === 'tags') {
      this.tags = next ? next.split(',') : [];
      return;
    }
    if (this.parse) this.values = this.parse(next);
    else if (this.pattern === 'otp')
      this.values = Object.fromEntries(
        parts.map((part, i) => [part.name, next[i] ?? '']),
      );
    else if (this.pattern === 'date') this.values = { text: next };
    else if (parts.length === 1) this.values = { [parts[0]!.name]: next };
    else {
      const split = next.split(this.combine);
      this.values = Object.fromEntries(
        parts.map((part, i) => [part.name, split[i] ?? '']),
      );
    }
  }

  /** `true` when any part differs from its starting value. */
  get dirty(): boolean {
    return this.parts.some(
      (part) =>
        this.partValue(part) !== (this.initial[part.name] ?? part.value ?? ''),
    );
  }

  get touched(): boolean {
    return this.isTouched;
  }

  // ---- lifecycle -----------------------------------------------------------

  override connectedCallback(): void {
    super.connectedCallback();
    const onKey = (event: KeyboardEvent) => this.onShortcut(event);
    this.ownerDocument.addEventListener('keydown', onKey);
    this.disposables.add(() =>
      this.ownerDocument.removeEventListener('keydown', onKey),
    );
    const view = this.ownerDocument.defaultView;
    if (view?.ResizeObserver) {
      this.resizer = new view.ResizeObserver(() => this.measure());
      this.resizer.observe(this);
      this.disposables.add(() => this.resizer?.disconnect());
    }
    this.disposables.add(() => {
      clearTimeout(this.timer);
      clearTimeout(this.announceTimer);
    });
    this.toggleAttribute(
      'data-nested',
      this.parentElement?.localName === this.localName,
    );
    this.restore();
  }

  private async loadPattern(name: string): Promise<void> {
    const load = this.patternLoader!;
    this.loading = true;
    try {
      patterns.set(name, await load(name));
    } catch (error) {
      this.errorState = error instanceof Error ? error.message : String(error);
      this.retried = '';
    } finally {
      this.loading = false;
    }
  }

  /** Re-checks the breakpoint against the current width. */
  measure(width = this.getBoundingClientRect().width): void {
    this.narrow = this.breakpoint > 0 && width > 0 && width < this.breakpoint;
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    if (changed.has('defaultValue') && this.defaultValue) {
      if (!Object.keys(this.data).length) this.value = this.defaultValue;
      this.initial = { ...this.values };
    }
    if (changed.has('toggles') && this.toggles)
      this.toggles = this.toggles.map((toggle) => ({ ...toggle }));
    if (changed.has('breakpoint')) this.measure();
    if (
      this.patternLoader &&
      this.pattern &&
      this.pattern !== 'otp' &&
      !patterns.has(this.pattern)
    )
      void this.loadPattern(this.pattern);
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    this.renders++;
    this.syncForm();
    const state = this.state;
    this.setAttribute('data-status', state.status);
    this.toggleAttribute('data-filled', this.value !== '');
    this.toggleAttribute('data-dirty', state.dirty);
    this.toggleAttribute('data-touched', state.touched);
    this.toggleAttribute('data-narrow', this.narrow);
    if (changed.has('locale') && this.locale) {
      this.lang = this.locale;
      if (changed.get('locale') !== undefined)
        this.fire('locale-change', { locale: this.locale });
    }
    for (const [property, token] of [
      ['gap', '--war-input-group-gap'],
      ['radius', '--war-input-group-radius'],
      ['minInputWidth', '--war-input-group-min-input'],
      ['addonWidth', '--war-input-group-addon-width'],
      ['addonAlign', '--war-input-group-addon-align'],
      ['alignItems', '--war-input-group-align'],
      ['brand', '--war-input-group-accent'],
      ['width', 'inline-size'],
    ] as const)
      if (changed.has(property)) {
        const value = this[property];
        if (value) this.style.setProperty(token, value);
        else if (changed.get(property)) this.style.removeProperty(token);
      }
    if (changed.has('fontScale') && this.fontScale !== 1)
      this.style.setProperty(
        '--war-input-group-font-scale',
        String(this.fontScale),
      );
    if (changed.has('theme')) {
      if (this.theme === 'light' || this.theme === 'dark')
        this.setAttribute('data-war-theme', this.theme);
      else if (changed.get('theme')) this.removeAttribute('data-war-theme');
    }
    if (changed.has('palette') && this.palette) {
      const [accent, addon, border] = this.palette;
      if (accent) this.style.setProperty('--war-input-group-accent', accent);
      if (addon)
        this.style.setProperty('--war-input-group-addon-surface', addon);
      if (border) this.style.setProperty('--war-input-group-border', border);
    }
  }

  private syncForm(): void {
    const internals = this.internals;
    if (!internals?.setFormValue) return;
    internals.setFormValue(this.disabled ? null : this.formValue());
    const error = Object.values(this.errors())[0];
    internals.setValidity?.(
      error ? { customError: true } : {},
      error ?? '',
      this.control() ?? undefined,
    );
  }

  /** The value submitted with the form. */
  formValue(): string | FormData {
    if (!this.names && !this.nameTemplate) return this.value;
    const form = new FormData();
    for (const [part, value] of Object.entries(this.values))
      form.append(
        this.names?.[part] ??
          this.nameTemplate
            .replace('{name}', this.name)
            .replace('{part}', part),
        value,
      );
    return form;
  }

  formResetCallback(): void {
    this.reset();
  }

  formDisabledCallback(disabled: boolean): void {
    this.disabled = disabled;
  }

  // ---- validation ----------------------------------------------------------

  /** Errors by part name, without changing what is shown. */
  errors(): WarInputGroupValues {
    const values = this.values;
    const errors: WarInputGroupValues = {};
    for (const part of this.parts) {
      const value = values[part.name] ?? '';
      const message =
        (this.required || part.required) && !value && this.pattern !== 'tags'
          ? this.text('inputGroupRequired')
          : (this.validators?.[part.name]?.(value, values) ?? '');
      if (message) errors[part.name] = message;
    }
    if (this.range) {
      const [from, to] = this.parts;
      const a = values[from?.name ?? ''];
      const b = values[to?.name ?? ''];
      if (a && b && Number(a) > Number(b))
        errors[to!.name] = this.text('inputGroupRange');
    }
    if (
      this.pattern === 'phone' &&
      values.number &&
      !phoneValid(values.number, values.country ?? 'US')
    )
      errors.number = this.text('inputGroupInvalid');
    const custom = patterns.get(this.pattern)?.validate?.(values);
    if (custom) errors[this.parts[0]!.name] = custom;
    return { ...errors, ...(this.partErrors ?? {}) };
  }

  /** Validates, shows the errors and returns `true` when there are none. */
  validate(): boolean {
    this.isTouched = true;
    const errors = this.errors();
    this.requestUpdate();
    const first = Object.keys(errors)[0];
    if (first && this.focusOnError) this.focusPart(first);
    return !first;
  }

  checkValidity(): boolean {
    return Object.keys(this.errors()).length === 0;
  }

  /** Shows errors returned by a server, by part name. */
  setErrors(errors: WarInputGroupValues): void {
    this.partErrors = { ...errors };
  }

  get state(): WarInputGroupState {
    const shown =
      this.isTouched || this.partErrors ? this.errors() : ({} as never);
    const status: WarInputGroupStatus =
      this.invalid || this.errorState || Object.keys(shown).length
        ? 'error'
        : this.status;
    return {
      value: this.value,
      values: this.values,
      status,
      dirty: this.dirty,
      touched: this.isTouched,
      loading: this.loading,
      errors: shown,
      tags: [...this.tags],
      filters: [...this.activeFilters],
    };
  }

  getState(): WarInputGroupState {
    return this.state;
  }

  /** Render count, last render time and element count. */
  diagnostics(): { renders: number; lastRenderMs: number; nodes: number } {
    return {
      renders: this.renders,
      lastRenderMs: this.lastRenderMs,
      nodes: this.shadowRoot?.querySelectorAll('*').length ?? 0,
    };
  }

  /** Names and values of the group as one sentence. */
  describe(): string {
    const values = this.values;
    const list = this.parts.map((part) => {
      const value =
        part.type === 'password'
          ? '•'.repeat((values[part.name] ?? '').length)
          : (values[part.name] ?? '');
      return `${part.label ?? part.name}: ${value || '—'}`;
    });
    return [
      this.label || this.text('inputGroupLabel'),
      this.prefixText,
      ...list,
      this.suffixText,
      ...Object.values(this.state.errors),
    ]
      .filter(Boolean)
      .join('. ');
  }

  /** Spoken summary of the changes since the last call. */
  describeChanges(): string {
    const summary = this.changes.join('. ');
    this.changes = [];
    if (summary) this.announce(summary);
    return summary;
  }

  /** Says a message to screen readers; messages in a burst are grouped. */
  announce(message: string): void {
    if (this.announceLevel === 'off') return;
    this.queued.push(message);
    clearTimeout(this.announceTimer);
    this.announceTimer = setTimeout(() => {
      this.announcement = this.queued.splice(0).join('. ');
      this.fire('announce', { message: this.announcement });
    }, 150);
  }

  /** Current token values, ready to paste into a style sheet. */
  exportTokens(): string {
    const style = getComputedStyle(this);
    return [
      '--war-input-group-accent:var(--_accent)',
      '--war-input-group-border:var(--_border)',
      '--war-input-group-surface:var(--_surface)',
      '--war-input-group-addon-surface:var(--_addon)',
      '--war-input-group-radius:var(--_radius)',
      '--war-input-group-height:var(--_h)',
      '--war-input-group-padding:var(--_pad)',
    ]
      .map((entry) => {
        const [token, alias] = entry.split(':') as [string, string];
        const value = style.getPropertyValue(alias.slice(4, -1)).trim();
        return `${token}: ${value};`;
      })
      .join('\n');
  }

  /** Tokens for a brand colour with the contrast of its text. */
  static createTheme(brand: string): {
    tokens: Record<string, string>;
    contrast: number;
  } {
    const hex = parseColor(brand);
    const [r, g, b] = [1, 3, 5].map((i) => {
      const c = (parseInt(hex.slice(i, i + 2), 16) || 0) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    }) as [number, number, number];
    const gray = (level: number) => {
      const fn = 'rgb';
      return `${fn}(${level} ${level} ${level})`;
    };
    const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const light = 1.05 / (luminance + 0.05);
    const dark = (luminance + 0.05) / 0.05;
    return {
      tokens: {
        '--war-input-group-accent': hex,
        '--war-input-group-focus': hex,
        '--war-input-group-border': hex,
        // Pure white or pure black text, whichever reads better.
        '--war-color-on-primary': gray(light >= dark ? 255 : 0),
      },
      contrast: Math.round(Math.max(light, dark) * 100) / 100,
    };
  }

  // ---- i18n ----------------------------------------------------------------

  private get language(): string {
    return this.locale || this.localize.locale;
  }

  private text(
    key: string,
    values: Record<string, string | number> = {},
  ): string {
    let text = this.messages?.[key];
    if (text === undefined) {
      text = this.localize.message(key, values);
    }
    for (const [name, value] of Object.entries(values))
      text = text.split(`{${name}}`).join(String(value));
    return this.pseudoLocale ? pseudo(text) : text;
  }

  /** Formats a number, date or currency amount with the group's locale. */
  formatted(value: number | Date): string {
    const options = {
      numberingSystem: this.numberingSystem || undefined,
    };
    if (value instanceof Date)
      return new Intl.DateTimeFormat(this.language, {
        ...options,
        calendar: this.calendar || undefined,
        timeZone: this.timeZone || undefined,
        ...(this.dateFormat ?? {}),
      }).format(value);
    const currency =
      this.pattern === 'currency'
        ? this.values.currency || this.currency
        : this.currency;
    return new Intl.NumberFormat(this.language, {
      ...options,
      ...(currency ? { style: 'currency', currency } : {}),
      ...(this.unit && !currency ? { style: 'unit', unit: this.unit } : {}),
      ...(this.numberFormat ?? {}),
    }).format(value);
  }

  // ---- editing -------------------------------------------------------------

  private fire(name: string, detail: unknown, cancelable = false): boolean {
    this.eventLog.push({
      type: `war-${name}`,
      detail,
      at: this.clock ? this.clock() : Date.now(),
    });
    if (this.eventLog.length > 50) this.eventLog.shift();
    return this.emit(name, detail, { cancelable });
  }

  private detail(
    part: string,
    source: WarInputGroupSource,
    values = this.values,
  ): WarInputGroupChangeDetail {
    return { value: this.value, values, part, source };
  }

  private transform(value: string, part: string): string {
    let next = patterns.get(this.pattern)?.normalize?.(value, part) ?? value;
    if (this.pattern === 'phone' && part === 'number')
      next = formatPhone(next, this.values.country ?? 'US');
    if (this.pattern === 'otp') next = next.slice(-1);
    for (const run of this.transforms ?? []) next = run(next, part);
    return next;
  }

  /** Writes one part, keeps linked parts in step and records history. */
  private write(part: string, value: string): void {
    const before = this.values;
    const old = before[part] ?? '';
    if (old === value) return;
    if (this.history) {
      this.undoStack.push(before);
      this.redoStack = [];
    }
    const next: WarInputGroupValues = { [part]: value };
    if (this.pattern === 'quantity')
      next[part === 'slider' ? 'quantity' : 'slider'] = value;
    if (this.pattern === 'date') {
      if (part === 'picker') next.text = value;
      else if (/^\d{4}-\d{2}-\d{2}$/.test(value)) next.picker = value;
    }
    if (this.pattern === 'color') {
      if (part === 'swatch') next.color = formatColor(value, this.colorFormat);
      else if (parseColor(value)) next.swatch = parseColor(value);
    }
    if (this.partErrors?.[part]) {
      const rest = { ...this.partErrors };
      delete rest[part];
      this.partErrors = Object.keys(rest).length ? rest : undefined;
    }
    this.changes.push(
      this.text('inputGroupChanged', { name: part, from: old, to: value }),
    );
    this.values = next;
    this.save();
  }

  private onPartInput(part: WarInputGroupPart, target: HTMLInputElement): void {
    const value = this.transform(target.value, part.name);
    if (this.controlled) {
      const proposed = { ...this.values, [part.name]: value };
      target.value = this.partValue(part);
      this.fire('input', {
        value: this.format?.(proposed) ?? value,
        values: proposed,
        part: part.name,
        source: 'user',
      });
      return;
    }
    if (target.value !== value) target.value = value;
    this.write(part.name, value);
    this.outcome = '';
    this.schedule(part.name);
    if (this.range) {
      const [from, to] = this.parts.map((p) => this.values[p.name] ?? '');
      this.fire('range-change', {
        from,
        to,
        valid: !(from && to && Number(from) > Number(to)),
      });
    }
    if (this.autoAdvance || this.pattern === 'otp') {
      if (part.maxLength && value.length >= part.maxLength) this.move(1);
      if (this.pattern === 'otp' && this.value.length === this.length && value)
        this.fire('complete', { value: this.value });
    }
    void this.suggest(value);
  }

  private schedule(part: string): void {
    const send = () => {
      this.lastEmit = this.clock ? this.clock() : Date.now();
      this.fire('input', this.detail(part, 'user'));
    };
    if (this.debounce) {
      clearTimeout(this.timer);
      this.timer = setTimeout(send, this.debounce);
    } else if (this.throttle) {
      const now = this.clock ? this.clock() : Date.now();
      if (now - this.lastEmit >= this.throttle) send();
    } else send();
  }

  private onPartChange(part: WarInputGroupPart): void {
    this.isTouched = true;
    const detail = this.detail(part.name, 'user');
    this.fire('part-change', detail);
    this.fire('change', detail);
    this.requestUpdate();
  }

  /** Sets one part (`setValue('city', 'Cali')`) or the whole value. */
  setValue(partOrValue: string, value?: string): void {
    if (value === undefined) this.value = partOrValue;
    else this.write(partOrValue, value);
    const part = value === undefined ? '' : partOrValue;
    this.fire('change', this.detail(part, 'api'));
  }

  clear(): void {
    if (this.disabled || this.readOnly) return;
    for (const part of this.parts)
      if (!part.options && part.type !== 'color') this.write(part.name, '');
    this.tags = [];
    this.fire('change', this.detail('', 'user'));
    this.focusPart();
  }

  reset(): void {
    this.data = { ...this.initial };
    this.partErrors = undefined;
    this.isTouched = false;
    this.tags = [];
    this.outcome = '';
    this.requestUpdate();
    this.fire('change', this.detail('', 'reset'));
  }

  undo(): void {
    const previous = this.undoStack.pop();
    if (!previous) return;
    this.redoStack.push(this.values);
    this.values = previous;
  }

  redo(): void {
    const next = this.redoStack.pop();
    if (!next) return;
    this.undoStack.push(this.values);
    this.values = next;
  }

  private save(): void {
    if (!this.persistKey) return;
    const secret = new Set(
      this.parts.filter((p) => p.type === 'password').map((p) => p.name),
    );
    try {
      localStorage.setItem(
        `${baseTag}:${this.persistKey}`,
        JSON.stringify({
          at: this.clock ? this.clock() : Date.now(),
          values: Object.fromEntries(
            Object.entries(this.values).filter(([k]) => !secret.has(k)),
          ),
        }),
      );
    } catch {
      /* storage disabled */
    }
  }

  private restore(): void {
    if (!this.persistKey) return;
    try {
      const saved = JSON.parse(
        localStorage.getItem(`${baseTag}:${this.persistKey}`) ?? 'null',
      ) as { at: number; values: WarInputGroupValues } | null;
      if (!saved) return;
      const now = this.clock ? this.clock() : Date.now();
      if (this.expires && now - saved.at > this.expires) return;
      this.data = saved.values;
    } catch {
      /* corrupt draft */
    }
  }

  // ---- focus and keys ------------------------------------------------------

  private controls(): HTMLElement[] {
    const list = [
      ...(this.shadowRoot?.querySelectorAll<HTMLElement>(
        '[part="group"] :is(input,select,button):not(:disabled)',
      ) ?? []),
    ];
    const order = this.focusOrder;
    if (!order) return list;
    const rank = (el: HTMLElement) => {
      const index = order.indexOf(el.dataset.part ?? el.dataset.action ?? '');
      return index < 0 ? order.length : index;
    };
    return list.sort((a, b) => rank(a) - rank(b));
  }

  private control(part?: string): HTMLInputElement | null {
    return (
      this.shadowRoot?.querySelector<HTMLInputElement>(
        part ? `[data-part="${part}"]` : '[data-part]',
      ) ?? null
    );
  }

  focusPart(part?: string): void {
    this.control(part)?.focus();
  }

  override focus(options?: FocusOptions): void {
    this.control()?.focus(options);
  }

  private move(step: number): void {
    const list = this.controls();
    const index = list.indexOf(this.shadowRoot!.activeElement as HTMLElement);
    list[index + step]?.focus();
  }

  private onKeydown(event: KeyboardEvent): void {
    const target = event.target as HTMLInputElement;
    const rtl = this.matches(':dir(rtl)') || this.dir === 'rtl';
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
    const back = rtl ? 'ArrowRight' : 'ArrowLeft';
    if (this.open === 'suggest' && this.options_.length) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const n = this.options_.length;
        this.active =
          (this.active + (event.key === 'ArrowDown' ? 1 : -1) + n) % n;
        return;
      }
      if (event.key === 'Enter' && this.active >= 0) {
        event.preventDefault();
        this.pick(this.options_[this.active]!);
        return;
      }
    }
    if (event.key === 'Escape') {
      if (this.open) this.open = '';
      else if (this.clearable) this.clear();
      return;
    }
    if (this.pattern === 'tags' && target.dataset.part === 'tag') {
      if (event.key === 'Enter' || this.separators.includes(event.key)) {
        event.preventDefault();
        this.addTag(target.value);
        return;
      }
      if (event.key === 'Backspace' && !target.value) {
        this.removeTag(this.tags.length - 1);
        return;
      }
    }
    if (this.pattern === 'otp' && event.key === 'Backspace' && !target.value) {
      event.preventDefault();
      this.move(-1);
      return;
    }
    if (
      this.keyboardNavigation &&
      (event.key === forward || event.key === back)
    ) {
      let atEdge = true;
      if (target.selectionStart !== null && target.selectionStart !== undefined)
        atEdge =
          event.key === forward
            ? target.selectionStart === target.value.length
            : target.selectionEnd === 0;
      if (atEdge) {
        event.preventDefault();
        this.move(event.key === forward ? 1 : -1);
      }
      return;
    }
    if (event.key === 'Enter' && target.tagName === 'INPUT') {
      if (this.actionLabel) void this.run('submit');
      else this.internals?.form?.requestSubmit();
    }
  }

  private onShortcut(event: KeyboardEvent): void {
    if (this.disabled) return;
    const combo = [
      event.ctrlKey || event.metaKey ? 'ctrl' : '',
      event.altKey ? 'alt' : '',
      event.shiftKey ? 'shift' : '',
      event.key.toLowerCase(),
    ]
      .filter(Boolean)
      .join('+');
    if (this.focusShortcut === combo) {
      event.preventDefault();
      this.focusPart();
      return;
    }
    const action = this.shortcuts?.[combo];
    if (action) {
      event.preventDefault();
      void this.run(action);
    }
  }

  // ---- actions -------------------------------------------------------------

  /**
   * Runs a named action (`submit`, `copy`, `clear`, `generate`, `increase`,
   * `decrease`, `voice`, `scan` or a menu id).
   */
  async run(action: string, confirmed = false): Promise<void> {
    if (this.disabled || this.loading) return;
    const detail: WarInputGroupActionDetail = {
      action,
      value: this.value,
      values: this.values,
    };
    if (!confirmed) {
      if (!this.fire('before-action', detail, true)) return;
      if (this.confirmActions?.includes(action)) {
        this.pending = action;
        this.open = 'confirm';
        return;
      }
    }
    this.open = '';
    try {
      if (action === 'clear') this.clear();
      else if (action === 'copy') await this.copy();
      else if (action === 'generate') await this.generate();
      else if (action === 'increase') this.stepBy(1);
      else if (action === 'decrease') this.stepBy(-1);
      else if (action === 'voice' && this.voiceInput)
        this.receive(await this.voiceInput());
      else if (action === 'scan' && this.scanner)
        this.receive(await this.scanner());
      else if (action === 'submit') await this.submit();
      this.fire('action', detail);
    } catch (error) {
      this.outcome = 'failed';
      this.retried = action;
      const message = error instanceof Error ? error.message : String(error);
      this.announce(message);
      this.fire('error', { message });
    }
  }

  /** Runs the failed action again. */
  async retry(): Promise<void> {
    const action = this.retried;
    this.errorState = '';
    this.outcome = '';
    if (action) await this.run(action, true);
  }

  /** Validates and calls `onSubmit`, or submits the owning form. */
  async submit(): Promise<void> {
    if (!this.validate()) return;
    if (this.recent && this.value)
      this.recentValues = [
        this.value,
        ...this.recentValues.filter((v) => v !== this.value),
      ].slice(0, 3);
    if (!this.onSubmit) {
      this.internals?.form?.requestSubmit();
      return;
    }
    this.loading = true;
    this.outcome = '';
    try {
      await this.onSubmit(this.values);
      this.outcome = 'done';
      this.announce(this.text('inputGroupDone'));
    } finally {
      this.loading = false;
    }
  }

  private receive(value: string): void {
    this.write(this.parts[0]!.name, value);
    this.fire('change', this.detail(this.parts[0]!.name, 'user'));
  }

  async copy(): Promise<void> {
    const text = this.copyFormat.split('{value}').join(this.value);
    await (this.writeClipboard ?? ((t) => navigator.clipboard.writeText(t)))(
      text,
    );
    this.outcome = 'copied';
    this.announce(this.text('inputGroupCopied'));
  }

  /** Fills the first part with `generator()`. */
  async generate(): Promise<void> {
    if (this.generator && !this.readOnly) this.receive(this.generator());
    await this.updateComplete;
  }

  stepBy(direction: number): void {
    if (this.readOnly) return;
    const part = this.parts.find((p) => p.type === 'number') ?? this.parts[0]!;
    let next = Number(this.values[part.name] || 0) + direction * this.step;
    if (this.min !== undefined) next = Math.max(this.min, next);
    if (this.max !== undefined) next = Math.min(this.max, next);
    this.write(part.name, String(Math.round(next * 1e6) / 1e6));
    this.fire('change', this.detail(part.name, 'user'));
  }

  private async suggest(query: string): Promise<void> {
    if (!this.suggestions && !this.provider) return;
    const id = ++this.requestId;
    let found: readonly WarInputGroupSuggestion[] = [];
    try {
      if (this.provider) found = query ? await this.provider(query) : [];
      else {
        const source = this.suggestions!;
        const list =
          typeof source === 'function'
            ? await source(query)
            : source.filter((item) =>
                item.toLowerCase().includes(query.toLowerCase()),
              );
        const recent = this.recent && !query ? this.recentValues : [];
        const sorted = this.locale
          ? [...list].sort(new Intl.Collator(this.locale).compare)
          : list;
        found = [...new Set([...recent, ...sorted])].map((label) => ({
          label,
        }));
      }
    } catch (error) {
      this.errorState = error instanceof Error ? error.message : String(error);
      return;
    }
    if (id !== this.requestId) return;
    this.matches_ = found.length;
    this.options_ = found.slice(0, 8);
    this.active = -1;
    this.open = found.length ? 'suggest' : '';
  }

  private pick(item: WarInputGroupSuggestion): void {
    for (const [part, value] of Object.entries(
      item.values ?? { [this.parts[0]!.name]: item.label },
    ))
      this.write(part, value);
    this.open = '';
    this.fire('change', this.detail(this.parts[0]!.name, 'user'));
  }

  addTag(text: string): void {
    const tag = text.trim();
    const full = this.maxTags > 0 && this.tags.length >= this.maxTags;
    if (!tag || full || this.tags.includes(tag)) return;
    this.tags = [...this.tags, tag];
    this.write('tag', '');
    const input = this.control('tag');
    if (input) input.value = '';
    this.announce(this.text('inputGroupTags', { count: this.tags.length }));
    this.fire('change', this.detail('tag', 'user'));
  }

  removeTag(index: number): void {
    if (!this.tags[index]) return;
    this.tags = this.tags.filter((_, i) => i !== index);
    this.fire('change', this.detail('tag', 'user'));
  }

  private toggle(toggle: WarInputGroupToggle): void {
    toggle.pressed = !toggle.pressed;
    this.fire('toggle-change', {
      id: toggle.id,
      pressed: toggle.pressed,
    });
    this.requestUpdate();
  }

  private chooseMenu(id: string): void {
    this.lastMenu = id;
    this.open = '';
    void this.run(id);
    this.requestUpdate();
  }

  // ---- rendering -----------------------------------------------------------

  private combo(action: string): string | undefined {
    return Object.entries(this.shortcuts ?? {}).find(
      ([, name]) => name === action,
    )?.[0];
  }

  private hint(action: string, label: string): string {
    const combo = this.combo(action);
    return combo ? `${label} (${combo})` : label;
  }

  private button(
    action: string,
    label: string,
    content: unknown,
    options: {
      onClick?: () => void;
      primary?: boolean;
      pressed?: boolean;
      expanded?: boolean;
      disabled?: boolean;
    } = {},
  ): TemplateResult {
    return html`<button
      type="button"
      part="button ${options.primary ? 'primary' : ''}"
      data-action=${action}
      aria-label=${label}
      title=${this.hint(action, label)}
      aria-keyshortcuts=${this.combo(action) ?? nothing}
      aria-pressed=${options.pressed ?? nothing}
      aria-expanded=${options.expanded ?? nothing}
      ?disabled=${this.disabled || options.disabled}
      @click=${options.onClick ?? (() => void this.run(action))}
    >
      ${content}
    </button>`;
  }

  private renderPart(
    part: WarInputGroupPart,
    index: number,
    errors: WarInputGroupValues,
  ): TemplateResult {
    const off =
      this.disabled ||
      part.disabled ||
      part.loading ||
      !!this.disabledParts?.includes(part.name);
    const name =
      part.label ??
      (this.parts.length > 1
        ? part.name
        : this.label || part.placeholder || this.text('inputGroupLabel'));
    const value = this.partValue(part);
    const common = {
      invalid: errors[part.name] || this.invalid ? 'true' : nothing,
    };
    const width = part.width ? `flex:0 0 ${part.width}` : '';
    if (part.options)
      return html`<select
        part="input"
        style=${width || 'flex:0 0 auto'}
        data-part=${part.name}
        data-testid=${this.testId ? `${this.testId}-${part.name}` : nothing}
        aria-label=${name}
        aria-invalid=${common.invalid}
        ?disabled=${off || this.readOnly}
        @change=${(event: Event) => {
          event.stopPropagation();
          const target = event.target as HTMLInputElement;
          this.onPartInput(part, target);
          this.onPartChange(part);
        }}
      >
        ${part.options.map(
          (option) =>
            html`<option
              value=${option.value}
              ?selected=${option.value === value}
            >
              ${option.label}
            </option>`,
        )}
      </select>`;
    const type =
      this.revealed && part.type === 'password'
        ? 'text'
        : (part.type ?? 'text');
    return html`<input
      part="input"
      style=${width}
      data-part=${part.name}
      data-testid=${this.testId ? `${this.testId}-${part.name}` : nothing}
      type=${type}
      min=${part.min ?? nothing}
      max=${part.max ?? nothing}
      step=${part.step ?? nothing}
      .value=${value}
      placeholder=${part.placeholder ?? nothing}
      inputmode=${part.inputmode ?? nothing}
      autocomplete=${part.autocomplete ?? nothing}
      maxlength=${part.maxLength && this.pattern !== 'otp' ? part.maxLength : nothing}
      aria-label=${this.parts.length === 1 && this.label ? nothing : name}
      aria-labelledby=${this.parts.length === 1 && this.label ? 'label' : nothing}
      aria-describedby="message addons"
      aria-invalid=${common.invalid}
      aria-posinset=${this.pattern === 'otp' ? index + 1 : nothing}
      aria-setsize=${this.pattern === 'otp' ? this.length : nothing}
      aria-busy=${part.loading ? 'true' : nothing}
      ?autofocus=${index === 0 && this.hasAttribute('autofocus')}
      ?disabled=${off}
      ?readonly=${this.readOnly || part.readOnly}
      ?required=${this.required || part.required}
      @input=${(event: Event) => {
        event.stopPropagation();
        this.onPartInput(part, event.target as HTMLInputElement);
      }}
      @change=${(event: Event) => {
        event.stopPropagation();
        this.onPartChange(part);
      }}
    />`;
  }

  private renderIcon(side: 'start' | 'end', icon: string): unknown {
    if (!icon) return nothing;
    if (!this.iconClickable)
      return html`<span part="addon icon" aria-hidden="true">${icon}</span>`;
    return this.button(
      `icon-${side}`,
      side === 'start' ? `${this.label} ${icon}` : `${icon} ${this.label}`,
      icon,
      { onClick: () => this.fire('icon-click', { side }) },
    );
  }

  private renderAddons(side: 'start' | 'end'): unknown {
    return (this.addons ?? [])
      .filter((addon) => (addon.side ?? 'start') === side && !addon.hidden)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map(
        (addon) =>
          html`<span
            part="addon"
            data-addon=${addon.id}
            aria-label=${addon.label ?? nothing}
            >${addon.content}</span
          >`,
      );
  }

  private renderButtons(): unknown {
    const value = this.value;
    const secret = this.parts.some((p) => p.type === 'password');
    const items = this.menuItems;
    const main =
      this.splitButton && items?.length
        ? (items.find((i) => i.id === this.lastMenu && this.rememberLast) ??
          items[0])
        : undefined;
    return html`
      ${
        this.clearable && value && !this.readOnly
          ? this.button('clear', this.text('inputGroupClear'), '✕')
          : nothing
      }
      ${
        this.revealable && secret
          ? this.button(
              'reveal',
              this.text(this.revealed ? 'inputGroupHide' : 'inputGroupShow'),
              '👁',
              {
                pressed: this.revealed,
                onClick: () => (this.revealed = !this.revealed),
              },
            )
          : nothing
      }
      ${
        this.steppers
          ? html`${this.button('decrease', this.text('inputGroupDecrease'), '−')}
            ${this.button('increase', this.text('inputGroupIncrease'), '+')}`
          : nothing
      }
      ${(this.toggles ?? []).map(
        (toggle) =>
          html`<button
            type="button"
            part="button"
            data-action=${toggle.id}
            role=${toggle.switch ? 'switch' : nothing}
            aria-checked=${toggle.switch ? String(!!toggle.pressed) : nothing}
            aria-pressed=${toggle.switch ? nothing : String(!!toggle.pressed)}
            ?disabled=${this.disabled}
            @click=${() => this.toggle(toggle)}
          >
            ${toggle.label}
          </button>`,
      )}
      ${
        this.copyable
          ? this.button(
              'copy',
              this.text(
                this.outcome === 'copied'
                  ? 'inputGroupCopied'
                  : 'inputGroupCopy',
              ),
              this.outcome === 'copied' ? '✓' : '⧉',
            )
          : nothing
      }
      ${
        this.generator
          ? this.button('generate', this.text('inputGroupGenerate'), '⟳')
          : nothing
      }
      ${
        this.voiceInput
          ? this.button('voice', this.text('inputGroupVoice'), '🎤')
          : nothing
      }
      ${
        this.scanner
          ? this.button('scan', this.text('inputGroupScan'), '▦')
          : nothing
      }
      ${
        this.actionLabel
          ? this.button(
              'submit',
              this.loading ? this.text('inputGroupLoading') : this.actionLabel,
              this.loading ? '…' : this.actionLabel,
              { primary: true, disabled: this.loading },
            )
          : nothing
      }
      ${
        main
          ? this.button(main.id, main.label, main.label, {
              primary: true,
              onClick: () => this.chooseMenu(main.id),
            })
          : nothing
      }
      ${
        items?.length
          ? this.button('menu', this.text('inputGroupMore'), '▾', {
              expanded: this.open === 'menu',
              onClick: () => (this.open = this.open === 'menu' ? '' : 'menu'),
            })
          : nothing
      }
    `;
  }

  private renderPopup(): unknown {
    if (this.open === 'menu')
      return html`<ul part="menu" role="menu">
        ${this.menuItems?.map(
          (item) =>
            html`<li role="none">
              <button
                type="button"
                role="menuitem"
                data-menu=${item.id}
                @click=${() => this.chooseMenu(item.id)}
              >
                ${item.label}
              </button>
            </li>`,
        )}
      </ul>`;
    if (this.open === 'suggest')
      return html`<ul part="suggestions" role="listbox">
        ${this.options_.map(
          (item, i) =>
            html`<li
              role="option"
              aria-selected=${i === this.active}
              aria-posinset=${i + 1}
              aria-setsize=${this.options_.length}
              @pointerdown=${(event: Event) => {
                event.preventDefault();
                this.pick(item);
              }}
            >
              ${item.label}
            </li>`,
        )}
        ${
          this.matches_ > this.options_.length
            ? html`<li role="presentation" data-more>
                +${new Intl.NumberFormat(this.language).format(this.matches_ - this.options_.length)}
              </li>`
            : nothing
        }
      </ul>`;
    if (this.open === 'confirm')
      return html`<div
        part="menu"
        role="alertdialog"
        aria-label=${this.confirmMessage || this.text('inputGroupConfirm')}
      >
        <p>${this.confirmMessage || this.text('inputGroupConfirm')}</p>
        <button
          type="button"
          data-confirm="yes"
          @click=${() => void this.run(this.pending, true)}
        >
          ${this.text('inputGroupYes')}
        </button>
        <button
          type="button"
          data-confirm="no"
          @click=${() => (this.open = '')}
        >
          ${this.text('inputGroupNo')}
        </button>
      </div>`;
    return nothing;
  }

  private renderExtra(): unknown {
    const values = this.values;
    if (this.pattern === 'password') {
      const rules = this.rules ?? defaultRules;
      const value = values.password ?? '';
      const passed = rules.filter((rule) => rule.test(value));
      return html`<meter
          min="0"
          max=${rules.length}
          low=${rules.length / 2}
          optimum=${rules.length}
          value=${passed.length}
          aria-label=${this.text('inputGroupStrength', {
            score: passed.length,
            max: rules.length,
          })}
        ></meter>
        <ul>
          ${rules.map(
            (rule) =>
              html`<li data-rule=${rule.id}>
                ${passed.includes(rule) ? '✓' : '✗'} ${rule.label}
              </li>`,
          )}
        </ul>`;
    }
    if (this.pattern === 'search' && this.filters)
      return html`<div part="chips">
        ${this.filters.map(
          (filter) =>
            html`<button
              type="button"
              part="chip"
              data-filter=${filter}
              aria-pressed=${this.activeFilters.includes(filter)}
              @click=${() => {
                this.activeFilters = this.activeFilters.includes(filter)
                  ? this.activeFilters.filter((f) => f !== filter)
                  : [...this.activeFilters, filter];
                this.fire('change', this.detail('query', 'user'));
              }}
            >
              ${filter}
            </button>`,
        )}
      </div>`;
    if (this.pattern === 'tags')
      return html`<div part="chips">
        ${this.tags.map(
          (tag, i) =>
            html`<button
              type="button"
              part="chip"
              aria-label=${this.text('inputGroupRemove', { name: tag })}
              ?disabled=${this.disabled || this.readOnly}
              @click=${() => this.removeTag(i)}
            >
              ${tag} ✕
            </button>`,
        )}
        ${
          this.tags.length
            ? nothing
            : html`<slot name="empty"
                >${this.emptyContent || this.text('inputGroupEmpty')}</slot
              >`
        }
      </div>`;
    if (this.pattern === 'currency' && values.amount)
      return html`<output>${this.formatted(Number(values.amount))}</output>`;
    if (this.pattern === 'date' && values.picker)
      return html`<output
        >${this.formatted(new Date(`${values.picker}T12:00:00Z`))}</output
      >`;
    if (this.unit && values.value)
      return html`<output>${this.formatted(Number(values.value))}</output>`;
    return nothing;
  }

  override render(): TemplateResult {
    const started = performance.now();
    const state = this.state;
    const errors = state.errors;
    const shownError =
      this.errorState ||
      (state.status === 'error'
        ? this.errorText || Object.values(errors).join('. ') || this.message
        : '');
    const message =
      shownError ||
      (this.outcome === 'failed' ? this.text('inputGroupFailed') : '') ||
      (this.outcome === 'done' ? this.text('inputGroupDone') : '') ||
      this.message ||
      this.helperText;
    const icons = { error: '⛔', warning: '⚠', success: '✓', info: 'ℹ' };
    const prefix =
      this.prefixText ||
      this.schema?.prefix ||
      (this.pattern === 'phone'
        ? (countries[this.values.country ?? '']?.flag ?? '')
        : (patterns.get(this.pattern)?.prefix ?? ''));
    const suffix =
      this.suffixText ||
      this.schema?.suffix ||
      patterns.get(this.pattern)?.suffix ||
      '';
    const label = this.label || this.schema?.label || '';
    const parts = this.parts;
    const view = html`
      <div part="field">
        ${label ? html`<span part="label" id="label">${label}</span>` : nothing}
        <div
          part="group"
          role="group"
          aria-label=${label || this.getAttribute('aria-label') || this.text('inputGroupLabel')}
          aria-disabled=${this.disabled ? 'true' : nothing}
          aria-busy=${this.loading ? 'true' : nothing}
          title=${this.disabled && this.disabledReason ? this.disabledReason : nothing}
          data-testid=${this.testId || nothing}
          @keydown=${(event: KeyboardEvent) => this.onKeydown(event)}
          @focusout=${(event: FocusEvent) => {
            if (
              !this.shadowRoot!.contains(event.relatedTarget as Node | null)
            ) {
              if (this.open === 'suggest') this.open = '';
            }
          }}
        >
          <slot name="start"></slot>
          ${this.renderIcon('start', this.prefixIcon)}
          ${prefix ? html`<span part="addon prefix">${prefix}</span>` : nothing}
          ${this.renderAddons('start')}
          ${parts.map((part, i) => this.renderPart(part, i, errors))}
          <slot></slot>
          ${
            this.counter
              ? html`<span
                  part="addon counter"
                  aria-label=${this.text('inputGroupCount', {
                    count: this.value.length,
                    max: this.counter,
                  })}
                  >${this.value.length}/${this.counter}</span
                >`
              : nothing
          }
          ${
            this.statusIcon && state.status !== 'none'
              ? html`<span part="addon status" aria-label=${state.status}
                  >${icons[state.status]}</span
                >`
              : nothing
          }
          ${suffix ? html`<span part="addon suffix">${suffix}</span>` : nothing}
          ${this.renderAddons('end')} ${this.renderIcon('end', this.suffixIcon)}
          ${this.renderButtons()}
          <slot name="end"></slot>
        </div>
      </div>
      <div part="popup">${this.renderPopup()}</div>
      <div part="message" id="message">
        ${message}
        ${this.disabled && this.disabledReason ? this.disabledReason : nothing}
        ${
          this.errorState || this.outcome === 'failed'
            ? html`<button
                type="button"
                data-action="retry"
                @click=${() => void this.retry()}
              >
                ${this.text('inputGroupRetry')}
              </button>`
            : nothing
        }
      </div>
      <span part="sr" id="addons"
        >${[prefix, suffix].filter(Boolean).join(' ')}</span
      >
      <div part="extra">${this.renderExtra()}</div>
      ${
        this.tooltip
          ? html`<div part="tooltip" role="tooltip">
              <slot name="tooltip">${this.tooltip}</slot>
            </div>`
          : nothing
      }
      ${this.showStatesAsText ? html`<p part="text">${this.describe()}</p>` : nothing}
      <span part="sr" role="status" aria-live=${this.announceLevel}
        >${this.announcement}</span
      >
    `;
    this.lastRenderMs = performance.now() - started;
    return view;
  }
}

defineWarElement('input-group', WarInputGroup);
