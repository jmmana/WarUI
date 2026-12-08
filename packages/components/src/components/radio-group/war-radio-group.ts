import { html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { live } from 'lit/directives/live.js';
import { repeat } from 'lit/directives/repeat.js';
import { defineWarElement } from '../../base/registration.js';
import { FormAssociatedMixin } from '../../base/form-associated.js';
import { closestAttribute, watchLocale } from '../../base/locale-watch.js';
import { devWarn } from '../../base/dev-warn.js';
import { WarElement } from '../../base/war-element.js';
import {
  fold,
  formatDate,
  formatMessage,
  formatNumber,
  normalizeDigits,
  pseudo,
  safeLocale,
  safeMarkup,
  sortOptions,
  type WarRadioGroupMessages,
} from './logic.js';
import { radioGroupStyles } from './styles.js';
import type {
  WarRadioGroupCause,
  WarRadioGroupChangeDetail,
  WarRadioGroupOption,
  WarRadioGroupState,
  WarRadioGroupValidator,
} from './types.js';

export type {
  WarRadioGroupCause,
  WarRadioGroupChangeDetail,
  WarRadioGroupOption,
  WarRadioGroupState,
  WarRadioGroupValidator,
};

/** Reserved value of the built-in "Other" option. */
export const radioGroupOtherValue = '__other__';

const resized = new WeakMap<Element, (width: number) => void>();
let resizer: ResizeObserver | undefined;
/** One ResizeObserver serves every group that adapts to its width. */
function watchWidth(host: Element, callback: (width: number) => void) {
  if (typeof ResizeObserver === 'undefined') return () => {};
  resizer ??= new ResizeObserver((entries) => {
    for (const entry of entries)
      resized.get(entry.target)?.(entry.contentRect.width);
  });
  resized.set(host, callback);
  resizer.observe(host);
  return () => {
    resized.delete(host);
    resizer?.unobserve(host);
  };
}

const cached = new Map<string, readonly WarRadioGroupOption[]>();
const tones = ['primary', 'success', 'warning', 'danger'];

/**
 * Single choice among options, as radios, buttons, cards, swatches or a scale.
 * @tag war-radio-group
 * @fires {CustomEvent<WarRadioGroupChangeDetail>} war-change - The value changed. In controlled mode apply `detail.value` yourself.
 * @fires {CustomEvent<WarRadioGroupChangeDetail>} war-before-change - Cancelable; fires before `war-change`.
 * @fires war-items-change - Options changed; `detail.removed` is a checked value that disappeared.
 * @fires war-interaction - Local usage signal (focus, select, search); nothing is sent anywhere.
 * @fires war-error - Loading, saving or a template failed.
 * @fires war-locale-change - The effective locale or direction changed.
 * @slot - `<option value data-description disabled>` or native radio labels, used when `options` is not set.
 * @slot hint - Rich group hint.
 * @slot empty - Content shown without options.
 * @slot footer - Content below the options.
 * @csspart group - The radio group container.
 * @csspart legend - The group label.
 * @csspart hint - The group hint.
 * @csspart option - One option label.
 * @csspart heading - One option group heading.
 * @csspart description - One option description.
 * @csspart tooltip - Option help bubble.
 * @csspart error - Validation message.
 * @csspart warning - Soft warning.
 * @csspart summary - Summary of the choice.
 * @csspart preview - Preview panel.
 */
export class WarRadioGroup extends FormAssociatedMixin(WarElement) {
  static override properties = {
    options: { attribute: false },
    label: { type: String },
    hint: { type: String },
    orientation: { type: String, reflect: true },
    variant: { type: String, reflect: true },
    layout: { type: String, reflect: true },
    controlled: { type: Boolean, reflect: true },
    readOnly: { type: Boolean, reflect: true, attribute: 'readonly' },
    clearable: { type: Boolean },
    noneLabel: { type: String, attribute: 'none-label' },
    allowOther: { type: Boolean, attribute: 'allow-other' },
    otherText: { type: String, attribute: 'other-text' },
    itemTemplate: { attribute: false },
    optionId: { attribute: false },
    enterToSelect: { type: Boolean, attribute: 'enter-to-select' },
    typeahead: { type: Boolean },
    typeaheadDelay: { type: Number, attribute: 'typeahead-delay' },
    selectOnFocus: { attribute: false },
    confirmSelection: { type: Boolean, attribute: 'confirm-selection' },
    allowDeselect: { type: Boolean, attribute: 'allow-deselect' },
    confirmChange: { type: Boolean, attribute: 'confirm-change' },
    shortcuts: { type: Boolean },
    showHints: { type: Boolean, attribute: 'show-hints' },
    touchTargets: { type: Boolean, reflect: true, attribute: 'touch-targets' },
    columns: { type: Number },
    density: { type: String, reflect: true },
    size: { type: String, reflect: true },
    indicatorPosition: {
      type: String,
      reflect: true,
      attribute: 'indicator-position',
    },
    indicatorStyle: {
      type: String,
      reflect: true,
      attribute: 'indicator-style',
    },
    alignItems: { type: String, reflect: true, attribute: 'align-items' },
    equalHeight: { type: Boolean, reflect: true, attribute: 'equal-height' },
    breakpoint: { type: Number },
    labelPosition: { type: String, reflect: true, attribute: 'label-position' },
    truncate: { type: Boolean, reflect: true },
    billing: { type: String },
    lowLabel: { type: String, attribute: 'low-label' },
    highLabel: { type: String, attribute: 'high-label' },
    preset: { type: String },
    unknownOption: { type: Boolean, attribute: 'unknown-option' },
    preview: { type: Boolean },
    previewTemplate: { attribute: false },
    invalid: { type: Boolean, reflect: true },
    error: { type: String },
    showError: { type: String, attribute: 'show-error' },
    validators: { attribute: false },
    asyncValidator: { attribute: false },
    warn: { attribute: false },
    parent: { type: String },
    exclusive: { type: String },
    persistKey: { type: String, attribute: 'persist-key' },
    sensitive: { type: Boolean },
    saveChoice: { attribute: false },
    busy: { type: Boolean, reflect: true },
    submitValue: { attribute: false },
    loadItems: { attribute: false },
    cacheKey: { type: String, attribute: 'cache-key' },
    loading: { type: Boolean, reflect: true },
    errorState: { type: String, attribute: 'error-state' },
    searchable: { type: Boolean },
    filter: { type: String },
    sortBy: { type: String, attribute: 'sort-by' },
    comparer: { attribute: false },
    virtual: { type: Boolean },
    itemHeight: { type: Number, attribute: 'item-height' },
    maxItems: { type: Number, attribute: 'max-items' },
    presets: { attribute: false },
    summary: { type: Boolean },
    summaryTemplate: { attribute: false },
    historyLimit: { type: Number, attribute: 'history-limit' },
    announce: { type: String },
    textAlternative: { type: String, attribute: 'text-alternative' },
    motion: { type: String, reflect: true },
    theme: { type: String, reflect: true },
    palette: { attribute: 'palette', reflect: true },
    fontScale: { type: Number, attribute: 'font-scale' },
    messages: { attribute: false },
    locale: { type: String },
    currency: { type: String },
    unit: { type: String },
    numberFormat: { attribute: false },
    dateFormat: { attribute: false },
    numberingSystem: { type: String, attribute: 'numbering-system' },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale' },
    writingMode: { type: String, reflect: true, attribute: 'writing-mode' },
    testId: { type: String, attribute: 'test-id' },
    clock: { attribute: false },
    debug: { type: Boolean },
    query: { state: true },
    pending: { state: true },
    tip: { state: true },
    announcement: { state: true },
    collapsed: { state: true },
    scrollStart: { state: true },
    asyncError: { state: true },
    panel: { state: true },
  };

  static override styles = [WarElement.styles, radioGroupStyles];

  /** Options as data; takes precedence over children. */
  declare options: readonly WarRadioGroupOption[] | undefined;
  /** Visible group label and accessible name. */
  declare label: string;
  declare hint: string;
  declare orientation: 'vertical' | 'horizontal';
  declare variant:
    | 'radio'
    | 'segmented'
    | 'button'
    | 'card'
    | 'swatch'
    | 'plan'
    | 'tile'
    | 'scale';
  declare layout: 'list' | 'grid' | 'inline';
  /** The selection only changes when `value` is assigned. */
  declare controlled: boolean;
  /** Shows the choice, focusable, without allowing changes. */
  declare readOnly: boolean;
  /** Adds a "None" option unless the group is required. */
  declare clearable: boolean;
  declare noneLabel: string;
  declare allowOther: boolean;
  declare otherText: string;
  declare itemTemplate:
    | ((
        option: WarRadioGroupOption,
        state: { checked: boolean; disabled: boolean },
      ) => unknown)
    | undefined;
  declare optionId: ((option: WarRadioGroupOption) => string) | undefined;
  declare enterToSelect: boolean;
  declare typeahead: boolean;
  declare typeaheadDelay: number;
  /** Set to false to move with arrows and choose with Space or Enter. */
  declare selectOnFocus: boolean;
  declare confirmSelection: boolean;
  declare allowDeselect: boolean;
  declare confirmChange: boolean;
  /** Digits 1 to 9 choose the matching option while the group has focus. */
  declare shortcuts: boolean;
  declare showHints: boolean;
  declare touchTargets: boolean;
  declare columns: number;
  declare density: 'comfortable' | 'compact' | 'spacious';
  declare size: 'sm' | 'md' | 'lg';
  declare indicatorPosition: 'start' | 'end' | 'top';
  declare indicatorStyle: 'dot' | 'check';
  declare alignItems: 'start' | 'center';
  declare equalHeight: boolean;
  /** Width in pixels under which the group becomes a single column. */
  declare breakpoint: number;
  declare labelPosition: 'end' | 'start' | 'below';
  declare truncate: boolean;
  declare billing: 'monthly' | 'yearly';
  declare lowLabel: string;
  declare highLabel: string;
  declare preset: '' | 'boolean';
  declare unknownOption: boolean;
  declare preview: boolean;
  declare previewTemplate:
    ((option: WarRadioGroupOption) => unknown) | undefined;
  declare invalid: boolean;
  declare error: string;
  declare showError: 'touched' | 'always' | 'submit';
  declare validators: readonly WarRadioGroupValidator[] | undefined;
  declare asyncValidator: ((value: string) => Promise<string>) | undefined;
  declare warn: WarRadioGroupValidator | undefined;
  /** Id of a group whose value filters options through `option.when`. */
  declare parent: string;
  /** Id of a group that must not hold the same value. */
  declare exclusive: string;
  declare persistKey: string;
  /** Never stored, even with `persistKey`. */
  declare sensitive: boolean;
  declare saveChoice: ((value: string) => Promise<void>) | undefined;
  declare busy: boolean;
  declare submitValue: ((value: string) => string) | undefined;
  declare loadItems:
    | ((signal: AbortSignal) => Promise<readonly WarRadioGroupOption[]>)
    | undefined;
  declare cacheKey: string;
  declare loading: boolean;
  declare errorState: string;
  declare searchable: boolean;
  declare filter: string;
  declare sortBy: 'none' | 'label' | 'value' | 'price';
  declare comparer:
    ((a: WarRadioGroupOption, b: WarRadioGroupOption) => number) | undefined;
  declare virtual: boolean;
  declare itemHeight: number;
  /** Caps rendered options; the rest is announced as hidden. */
  declare maxItems: number;
  declare presets: Readonly<Record<string, string>> | undefined;
  declare summary: boolean;
  declare summaryTemplate:
    ((option: WarRadioGroupOption | undefined) => unknown) | undefined;
  declare historyLimit: number;
  declare announce: 'off' | 'polite' | 'verbose';
  declare textAlternative: 'none' | 'hidden' | 'visible';
  declare motion: 'auto' | 'reduce' | 'full';
  declare theme: '' | 'high-contrast';
  declare palette: '' | 'semantic' | 'safe';
  declare fontScale: number;
  declare messages: WarRadioGroupMessages | undefined;
  declare locale: string;
  declare currency: string;
  declare unit: string;
  declare numberFormat: Intl.NumberFormatOptions | undefined;
  declare dateFormat: Intl.DateTimeFormatOptions | undefined;
  declare numberingSystem: string;
  declare pseudoLocale: boolean;
  declare writingMode: 'horizontal-tb' | 'vertical-rl' | 'vertical-lr';
  /** Prefix of the `data-testid` attributes; empty removes them. */
  declare testId: string;
  /** Time source in milliseconds, replaceable in tests. */
  declare clock: () => number;
  declare debug: boolean;

  declare private query: string;
  declare private pending: string | undefined;
  declare private tip: string;
  declare private announcement: string;
  declare private collapsed: ReadonlySet<string>;
  declare private scrollStart: number;
  declare private asyncError: string;
  declare private panel: string;

  private readonly observer =
    typeof MutationObserver === 'undefined'
      ? undefined
      : new MutationObserver(() => this.requestUpdate());

  private past: string[] = [];
  private stats = { focus: 0, select: 0, search: 0 };
  private eventLog: { type: string; value: string; at: number }[] = [];
  private isTouched = false;
  private submitted = false;
  private typed = '';
  private typedAt = 0;
  private active = '';
  private request: AbortController | undefined;
  private linked: Element[] = [];
  private lastValues: string[] | undefined;
  private paused = false;
  private unwatch: (() => void) | undefined;

  constructor() {
    super();
    Object.assign(this, {
      options: undefined,
      label: '',
      hint: '',
      orientation: 'vertical',
      variant: 'radio',
      layout: 'list',
      controlled: false,
      readOnly: false,
      clearable: false,
      noneLabel: '',
      allowOther: false,
      otherText: '',
      enterToSelect: false,
      typeahead: false,
      typeaheadDelay: 500,
      selectOnFocus: true,
      confirmSelection: false,
      allowDeselect: false,
      confirmChange: false,
      shortcuts: false,
      showHints: false,
      touchTargets: false,
      columns: 0,
      density: 'comfortable',
      size: 'md',
      indicatorPosition: 'start',
      indicatorStyle: 'dot',
      alignItems: 'start',
      equalHeight: false,
      breakpoint: 0,
      labelPosition: 'end',
      truncate: false,
      billing: 'monthly',
      lowLabel: '',
      highLabel: '',
      preset: '',
      unknownOption: false,
      preview: false,
      invalid: false,
      error: '',
      showError: 'touched',
      parent: '',
      exclusive: '',
      persistKey: '',
      sensitive: false,
      busy: false,
      cacheKey: '',
      loading: false,
      errorState: '',
      searchable: false,
      filter: '',
      sortBy: 'none',
      virtual: false,
      itemHeight: 32,
      maxItems: 0,
      summary: false,
      historyLimit: 20,
      announce: 'polite',
      textAlternative: 'none',
      motion: 'auto',
      theme: '',
      palette: '',
      fontScale: 1,
      locale: '',
      currency: '',
      unit: '',
      numberingSystem: '',
      pseudoLocale: false,
      writingMode: 'horizontal-tb',
      testId: 'radio',
      clock: () => Date.now(),
      debug: false,
      query: '',
      tip: '',
      announcement: '',
      collapsed: new Set<string>(),
      scrollStart: 0,
      asyncError: '',
      panel: '',
    });
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated && this.breakpoint) this.requestUpdate('breakpoint');
    this.observer?.observe(this, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: [
        'value',
        'disabled',
        'label',
        'data-description',
        'slot',
      ],
    });
    this.disposables.add(
      watchLocale(this, () => {
        this.requestUpdate();
        this.emit('locale-change', {
          locale: this.effectiveLocale ?? '',
          direction: this.direction,
        });
      }),
    );
    const listener = (event: Event) => {
      if (this.linked.includes(event.target as Element)) this.followLinks();
    };
    const root = this.getRootNode();
    root.addEventListener('war-change', listener);
    this.disposables.add(() =>
      root.removeEventListener('war-change', listener),
    );
  }

  override disconnectedCallback(): void {
    this.observer?.disconnect();
    this.request?.abort();
    this.unwatch?.();
    this.unwatch = undefined;
    super.disconnectedCallback();
  }

  /* ---------- data ---------- */

  private get effectiveLocale(): string | undefined {
    const base = safeLocale(
      this.locale || closestAttribute(this, 'lang') || undefined,
    );
    return this.numberingSystem
      ? safeLocale(`${base ?? 'en'}-u-nu-${this.numberingSystem}`)
      : base;
  }

  private text(
    key: Parameters<typeof formatMessage>[0],
    values: Record<string, string | number> = {},
  ): string {
    const message = formatMessage(
      key,
      values,
      this.messages,
      this.effectiveLocale,
    );
    return this.pseudoLocale ? pseudo(message) : message;
  }

  private childOptions(): WarRadioGroupOption[] {
    const found = this.querySelectorAll(
      ':scope > option, :scope > label > input[type="radio"]',
    );
    return [...found].map((node) => {
      const source =
        node.tagName === 'INPUT' ? (node.parentElement as Element) : node;
      const text = source.textContent?.trim() ?? '';
      return {
        value: node.getAttribute('value') ?? text,
        label: node.getAttribute('label') ?? text,
        description: node.getAttribute('data-description') ?? undefined,
        disabled: node.hasAttribute('disabled'),
        group: node.getAttribute('data-group') ?? undefined,
      };
    });
  }

  /** All options before searching, with built-in ones added. */
  private get items(): readonly WarRadioGroupOption[] {
    let list: readonly WarRadioGroupOption[] =
      this.options ?? this.childOptions();
    // Data may come from untyped sources; drop anything that is not an option.
    const raw: unknown = list;
    list = (Array.isArray(raw) ? (raw as unknown[]) : []).filter(
      (item): item is WarRadioGroupOption =>
        typeof (item as Partial<WarRadioGroupOption> | null)?.value ===
        'string',
    );
    if (this.preset === 'boolean' && !list.length) {
      list = [
        { value: 'true', label: this.text('yes') },
        { value: 'false', label: this.text('no') },
        ...(this.unknownOption
          ? [{ value: 'unknown', label: this.text('unknown') }]
          : []),
      ];
    }
    const parent = this.parent ? this.peer(this.parent)?.value : undefined;
    if (this.parent)
      list = list.filter(
        (item) => !item.when || item.when.includes(parent ?? ''),
      );
    list = sortOptions(list, this.sortBy, this.effectiveLocale, this.comparer);
    const extra: WarRadioGroupOption[] = [];
    if (this.allowOther)
      extra.push({ value: radioGroupOtherValue, label: this.text('other') });
    if (this.clearable && !this.required)
      extra.push({ value: '', label: this.noneLabel || this.text('none') });
    return extra.length ? [...list, ...extra] : list;
  }

  /** Options after search and the render cap. */
  private get visible(): readonly WarRadioGroupOption[] {
    const needle = fold(normalizeDigits(this.query || this.filter));
    let list = this.items;
    if (needle)
      list = list.filter(
        (item) =>
          item.value === this.value ||
          fold(normalizeDigits(item.label ?? item.value)).includes(needle),
      );
    if (this.maxItems > 0 && list.length > this.maxItems) {
      const head = list.slice(0, this.maxItems);
      const chosen = list.find((item) => item.value === this.value);
      return chosen && !head.includes(chosen) ? [...head, chosen] : head;
    }
    return list;
  }

  private isOff(item: WarRadioGroupOption): boolean {
    return (
      this.effectivelyDisabled ||
      Boolean(item.disabled) ||
      item.availability === 0
    );
  }

  private get selected(): WarRadioGroupOption | undefined {
    return this.items.find((item) => item.value === this.value);
  }

  private labelOf(item: WarRadioGroupOption | undefined): string {
    const label = item ? (item.label ?? item.value) : '';
    return this.pseudoLocale ? pseudo(label) : label;
  }

  private peer(id: string): WarRadioGroup | undefined {
    const root = this.getRootNode() as Document | ShadowRoot;
    return (root.getElementById?.(id) as WarRadioGroup | null) ?? undefined;
  }

  private followLinks(): void {
    this.requestUpdate();
    if (
      this.parent &&
      this.value &&
      !this.items.some((item) => item.value === this.value)
    )
      this.commit('', 'rule');
  }

  /* ---------- state and validation ---------- */

  /** True when the value differs from the default. */
  get dirty(): boolean {
    return this.value !== this.defaultValue;
  }

  /** True after the group lost focus or a choice was made. */
  get touched(): boolean {
    return this.isTouched;
  }

  /** Boolean preset value; undefined when nothing or "unknown" is chosen. */
  get booleanValue(): boolean | undefined {
    if (this.value === 'true') return true;
    return this.value === 'false' ? false : undefined;
  }

  /** Numeric value, for scales; undefined when the value is not a number. */
  get valueAsNumber(): number | undefined {
    const number = Number(normalizeDigits(this.value));
    return this.value && Number.isFinite(number) ? number : undefined;
  }

  /** Every current error message. */
  get errors(): readonly string[] {
    if (this.effectivelyDisabled) return [];
    const list: string[] = [];
    if (this.required && !this.value) list.push(this.text('required'));
    if (this.value === radioGroupOtherValue && !this.otherText.trim())
      list.push(this.text('otherRequired'));
    if (
      this.exclusive &&
      this.value &&
      this.peer(this.exclusive)?.value === this.value
    )
      list.push(this.text('conflict'));
    for (const rule of this.validators ?? []) {
      const message = rule(this.value);
      if (message) list.push(message);
    }
    if (this.asyncError) list.push(this.asyncError);
    if (this.error) list.push(this.error);
    return list;
  }

  /** Soft warnings; they never block submission. */
  get warnings(): readonly string[] {
    return [this.warn?.(this.value), this.selected?.warning].filter(
      (message): message is string => Boolean(message),
    );
  }

  private async runAsyncValidator(): Promise<void> {
    const value = this.value;
    this.asyncError = '';
    if (!this.asyncValidator) return;
    const message = await this.asyncValidator(value).catch((error: unknown) => {
      this.emit('error', { source: 'validator', error });
      return '';
    });
    if (value === this.value) this.asyncError = message;
  }

  /** Marks the group as submitted so errors show, and focuses it if invalid. */
  focusFirstError(): boolean {
    this.submitted = true;
    this.requestUpdate();
    if (!this.errors.length) return false;
    this.focus();
    return true;
  }

  /* ---------- imperative API ---------- */

  private log(type: string): void {
    this.eventLog.push({ type, value: this.value, at: this.clock() });
    if (this.eventLog.length > 50) this.eventLog.shift();
  }

  private interact(kind: 'focus' | 'select' | 'search'): void {
    this.stats[kind] += 1;
    this.log(kind);
    this.emit('interaction', { kind, value: this.value });
  }

  private say(message: string): void {
    if (this.announce !== 'off') this.announcement = message;
  }

  /** Runs the change pipeline; returns false when blocked or cancelled. */
  private commit(value: string, cause: WarRadioGroupCause): boolean {
    const previousValue = this.value;
    if (value === previousValue) return false;
    const detail = { value, previousValue, cause };
    if (!this.emit('before-change', detail, { cancelable: true })) {
      this.requestUpdate();
      return false;
    }
    if (!this.controlled) {
      this.value = value;
      if (cause !== 'undo') {
        this.past.push(previousValue);
        this.past = this.past.slice(
          -Math.max(this.historyLimit, 0) || Infinity,
        );
        if (this.historyLimit <= 0) this.past = [];
      }
      this.persist(value);
    }
    // A new choice stops any preview that is still playing.
    for (const media of this.renderRoot.querySelectorAll<HTMLMediaElement>(
      'audio, video',
    ))
      media.pause();
    this.requestUpdate();
    const item = this.items.find((entry) => entry.value === value);
    let message = value
      ? this.text('selected', { label: this.labelOf(item) })
      : this.text('cleared');
    if (cause === 'reset') message = this.text('reset');
    if (this.announce === 'verbose' && item?.description)
      message = `${message}. ${item.description}`;
    this.say(message);
    this.log('change');
    this.emit<WarRadioGroupChangeDetail>('change', detail);
    return true;
  }

  private choose(value: string): void {
    if (this.effectivelyDisabled || this.readOnly || this.busy) return;
    this.isTouched = true;
    let next = value;
    if (value === this.value) {
      if (!this.allowDeselect || this.required) return;
      next = '';
    }
    if (this.confirmChange && this.value) {
      this.pending = next;
      this.requestUpdate();
      return;
    }
    this.apply(next);
  }

  private apply(value: string): void {
    const previous = this.value;
    const cause = value ? 'user' : 'deselect';
    if (!this.commit(value, cause)) return;
    this.interact('select');
    void this.runAsyncValidator();
    void this.save(value, previous);
  }

  private async save(value: string, previous: string): Promise<void> {
    if (!this.saveChoice) return;
    this.busy = true;
    this.errorState = '';
    this.say(this.text('saving'));
    try {
      await this.saveChoice(value);
    } catch (error) {
      this.errorState = error instanceof Error ? error.message : 'save';
      if (!this.controlled) this.value = previous;
      this.emit('error', { source: 'save', error, value });
    } finally {
      this.busy = false;
    }
  }

  /** Chooses a value from code. Unknown or disabled values are ignored. */
  select(value: string): boolean {
    const item = this.items.find((entry) => entry.value === value);
    if (!item || item.disabled) return false;
    return this.commit(value, 'api');
  }

  clear(): boolean {
    return this.commit('', 'api');
  }

  /** Restores the default value and the pristine state. */
  reset(): void {
    this.commit(this.defaultValue, 'reset');
    this.forget();
  }

  private forget(): void {
    this.isTouched = false;
    this.submitted = false;
    this.asyncError = '';
    this.past = [];
    if (this.persistKey) this.storage()?.removeItem(this.persistKey);
    this.requestUpdate();
  }

  override formResetCallback(): void {
    super.formResetCallback();
    this.otherText = '';
    this.forget();
  }

  /** Previous values, oldest first. */
  get history(): readonly string[] {
    return [...this.past];
  }

  undo(): boolean {
    const value = this.past.pop();
    return value === undefined ? false : this.commit(value, 'undo');
  }

  applyPreset(name: string): boolean {
    const value = this.presets?.[name];
    return value === undefined ? false : this.select(value);
  }

  focusOption(value: string): boolean {
    const input = this.inputs().find((entry) => entry.value === value);
    if (!input || input.disabled) return false;
    this.active = value;
    input.focus();
    this.requestUpdate();
    return true;
  }

  /** Focuses the selected option, or the first enabled one. */
  override focus(options?: FocusOptions): void {
    this.inputs()
      .find((input) => input.tabIndex === 0)
      ?.focus(options);
  }

  getStats(): Readonly<{ focus: number; select: number; search: number }> {
    return { ...this.stats };
  }

  resetStats(): void {
    this.stats = { focus: 0, select: 0, search: 0 };
  }

  getEventLog(): readonly { type: string; value: string; at: number }[] {
    return [...this.eventLog];
  }

  getState(): WarRadioGroupState {
    return {
      value: this.value,
      options: this.visible.map((item) => ({
        value: item.value,
        label: this.labelOf(item),
        checked: item.value === this.value,
        disabled: this.isOff(item),
      })),
      dirty: this.dirty,
      touched: this.touched,
      errors: this.errors,
      disabled: this.effectivelyDisabled,
      readOnly: this.readOnly,
    };
  }

  /** The options and the choice as plain text. */
  describe(): string {
    const lines = this.items.map(
      (item, index) =>
        `${formatNumber(index + 1, this.effectiveLocale)}. ${this.labelOf(item)}` +
        (item.value === this.value ? ' (x)' : ''),
    );
    return [this.label, ...lines].filter(Boolean).join('\n');
  }

  /** What changed since the default, in one line. */
  describeChanges(): string {
    if (!this.dirty) return '';
    const name = (value: string) =>
      this.labelOf(this.items.find((item) => item.value === value)) || '-';
    const steps = this.past.length;
    return `${name(this.defaultValue)} → ${name(this.value)}${steps > 1 ? ` (${steps})` : ''}`;
  }

  /** Local health report; nothing leaves the page. */
  diagnostics() {
    const values = this.items.map((item) => item.value);
    return {
      options: values.length,
      rendered: this.inputs().length,
      duplicates: values.filter((value, at) => values.indexOf(value) !== at),
      unknownValue: Boolean(this.value) && !values.includes(this.value),
      errors: this.errors,
    };
  }

  /** Names of the CSS tokens the group reads. */
  async exportTokens(): Promise<Record<string, string>> {
    const { tokenNames } = await import('./tools.js');
    const computed = this.ownerDocument.defaultView?.getComputedStyle(this);
    return Object.fromEntries(
      tokenNames(radioGroupStyles.cssText).map((name) => [
        name,
        computed?.getPropertyValue(name).trim() ?? '',
      ]),
    );
  }

  /** Loads options with `loadItems`, cancelling any older request. */
  async retry(): Promise<void> {
    if (!this.loadItems) {
      this.errorState = '';
      return;
    }
    this.request?.abort();
    const request = new AbortController();
    this.request = request;
    const hit = this.cacheKey ? cached.get(this.cacheKey) : undefined;
    if (hit) {
      this.options = hit;
      return;
    }
    this.loading = true;
    this.errorState = '';
    try {
      const options = await this.loadItems(request.signal);
      if (request.signal.aborted) return;
      if (this.cacheKey) cached.set(this.cacheKey, options);
      this.options = options;
      this.loading = false;
    } catch (error) {
      if (request.signal.aborted) return;
      this.loading = false;
      this.errorState = this.text('failed');
      this.emit('error', { source: 'load', error });
    }
  }

  /** Stops or resumes rendering, for bulk updates. */
  pause(paused = true): void {
    this.paused = paused;
    if (!paused) this.requestUpdate();
  }

  /** Releases observers and requests; connecting again restores them. */
  destroy(): void {
    this.remove();
    this.past = [];
    this.eventLog = [];
  }

  private storage(): Storage | undefined {
    try {
      return this.ownerDocument.defaultView?.localStorage;
    } catch {
      return undefined;
    }
  }

  private persist(value: string): void {
    if (!this.persistKey || this.sensitive) return;
    try {
      this.storage()?.setItem(this.persistKey, value);
    } catch (error) {
      this.emit('error', { source: 'storage', error });
    }
  }

  /* ---------- keyboard ---------- */

  private inputs(): HTMLInputElement[] {
    return [
      ...this.renderRoot.querySelectorAll<HTMLInputElement>(
        'input[type="radio"]',
      ),
    ];
  }

  private moveTo(item: WarRadioGroupOption): void {
    this.active = item.value;
    if (this.virtual) {
      const at = this.visible.indexOf(item);
      const scroller = this.renderRoot.querySelector('.scroller');
      this.scrollStart = Math.max(at - 3, 0);
      if (scroller) scroller.scrollTop = this.scrollStart * this.itemHeight;
      this.performUpdate();
    }
    this.inputs()
      .find((input) => input.value === item.value)
      ?.focus();
    if (this.selectOnFocus && !this.confirmSelection) {
      if (item.value !== this.value) this.choose(item.value);
    }
    this.requestUpdate();
  }

  private gridColumns(): number {
    if (this.layout !== 'grid') return 1;
    return Math.max(this.columns, 1);
  }

  private handleKey(event: KeyboardEvent): void {
    const target = event.target as HTMLInputElement;
    if (event.key === 'Escape' && this.tip) {
      this.tip = '';
      event.preventDefault();
      return;
    }
    if (target.type !== 'radio') return;
    if (
      (event.ctrlKey || event.metaKey) &&
      !event.shiftKey &&
      event.key.toLowerCase() === 'z'
    ) {
      event.preventDefault();
      this.undo();
      return;
    }
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === ' ' || event.key === 'Enter') {
      const enter = event.key === 'Enter';
      if (enter && !this.enterToSelect && this.selectOnFocus) return;
      event.preventDefault();
      this.choose(target.value);
      return;
    }
    const enabled = this.visible.filter((item) => !this.isOff(item));
    const at = enabled.findIndex((item) => item.value === target.value);
    const rtl = this.direction === 'rtl';
    const columns = this.gridColumns();
    const steps: Record<string, number> = {
      ArrowDown: columns,
      ArrowUp: -columns,
      ArrowRight: rtl ? -1 : 1,
      ArrowLeft: rtl ? 1 : -1,
    };
    const step = steps[event.key];
    let next: WarRadioGroupOption | undefined;
    if (step !== undefined)
      next = enabled[(at + step + enabled.length * columns) % enabled.length];
    else if (event.key === 'Home') next = enabled[0];
    else if (event.key === 'End') next = enabled.at(-1);
    else if (this.shortcuts && /^[1-9]$/.test(normalizeDigits(event.key))) {
      next = this.visible[Number(normalizeDigits(event.key)) - 1];
      if (next && this.isOff(next)) next = undefined;
      if (next) {
        event.preventDefault();
        this.focusOption(next.value);
        this.choose(next.value);
      }
      return;
    } else if (this.typeahead && event.key.length === 1) {
      const now = this.clock();
      if (now - this.typedAt > this.typeaheadDelay) this.typed = '';
      this.typedAt = now;
      this.typed += fold(event.key);
      next = enabled.find((item) =>
        fold(item.label ?? item.value).startsWith(this.typed),
      );
    } else return;
    event.preventDefault();
    if (next) this.moveTo(next);
  }

  /* ---------- lifecycle ---------- */

  protected override shouldUpdate(): boolean {
    return !this.paused;
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    if (changed.has('options')) {
      const values = this.items.map((item) => item.value);
      const previous = this.lastValues;
      this.lastValues = values;
      if (previous) {
        const removed =
          this.value &&
          previous.includes(this.value) &&
          !values.includes(this.value)
            ? this.value
            : '';
        this.emit('items-change', { values, removed });
      }
      const duplicates = values.filter((v, at) => values.indexOf(v) !== at);
      if (duplicates.length)
        devWarn(
          'war-radio-group',
          `duplicate option values: ${duplicates.join()}`,
        );
    }
  }

  protected override firstUpdated(): void {
    if (this.persistKey && !this.sensitive && !this.value) {
      const stored = this.storage()?.getItem(this.persistKey);
      if (stored) this.value = stored;
    }
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (changed.has('breakpoint') && this.breakpoint && !this.unwatch)
      this.unwatch = watchWidth(this, (width) => {
        // A hidden container reports no width; keep the last layout.
        if (width > 0)
          this.toggleAttribute('data-narrow', width < this.breakpoint);
      });
    if (changed.has('loadItems') && this.loadItems) void this.retry();
    if (changed.has('parent') || changed.has('exclusive')) {
      this.linked = [this.parent, this.exclusive]
        .map((id) => (id ? this.peer(id) : undefined))
        .filter((element) => element !== undefined);
      if (this.linked.length) queueMicrotask(() => this.followLinks());
    }
    if (changed.has('debug') && this.debug)
      this.panel = JSON.stringify(this.diagnostics());
    this.style.setProperty('--_font-scale', String(this.fontScale));
    if (this.columns > 0)
      this.style.setProperty('--_columns', `repeat(${this.columns}, 1fr)`);
    else this.style.removeProperty('--_columns');
    for (const node of this.renderRoot.querySelectorAll<HTMLElement>(
      '[data-color]',
    ))
      node.style.setProperty('--_swatch', node.dataset.color ?? '');
    for (const node of this.renderRoot.querySelectorAll<HTMLElement>(
      '[data-tone]',
    ))
      node.style.setProperty(
        '--_tone',
        `var(--war-color-${node.dataset.tone})`,
      );
    for (const node of this.renderRoot.querySelectorAll<HTMLElement>(
      '[data-space]',
    ))
      node.style.setProperty('--_space', `${node.dataset.space}px`);
    const errors = this.errors;
    this.setValidity(
      errors.length
        ? this.required && !this.value
          ? { valueMissing: true }
          : { customError: true }
        : {},
      errors[0] ?? '',
      this.inputs()[0],
    );
    if (!this.effectivelyDisabled) {
      const value =
        this.value === radioGroupOtherValue ? this.otherText : this.value;
      this.internals.setFormValue(this.submitValue?.(value) ?? value);
    }
    const state = this.internals.states as Set<string> | undefined;
    const flags = {
      dirty: this.dirty,
      touched: this.touched,
      invalid: errors.length > 0,
      readonly: this.readOnly,
    };
    for (const [name, on] of Object.entries(flags)) {
      if (on) state?.add(name);
      else state?.delete(name);
    }
    this.dataset.state = this.loading
      ? 'loading'
      : this.errorState
        ? 'error'
        : this.value
          ? 'selected'
          : 'empty';
  }

  /* ---------- rendering ---------- */

  private priceText(item: WarRadioGroupOption): string {
    const price =
      this.billing === 'yearly' && item.priceYearly !== undefined
        ? item.priceYearly
        : item.price;
    if (price === undefined) return '';
    return formatNumber(price, this.effectiveLocale, {
      ...(this.currency ? { style: 'currency', currency: this.currency } : {}),
      ...this.numberFormat,
    });
  }

  private facts(item: WarRadioGroupOption): string[] {
    const facts = [this.priceText(item)];
    if (item.quantity !== undefined)
      facts.push(
        formatNumber(
          item.quantity,
          this.effectiveLocale,
          this.unit
            ? { style: 'unit', unit: this.unit, ...this.numberFormat }
            : this.numberFormat,
        ),
      );
    if (item.date)
      facts.push(formatDate(item.date, this.effectiveLocale, this.dateFormat));
    if (item.availability !== undefined)
      facts.push(this.text('left', { count: item.availability }));
    return facts.filter(Boolean);
  }

  private content(
    item: WarRadioGroupOption,
    index: number,
    checked: boolean,
  ): unknown {
    if (this.itemTemplate) {
      try {
        return html`<span id=${`label-${index}`}
          >${this.itemTemplate(item, {
            checked,
            disabled: this.isOff(item),
          })}</span
        >`;
      } catch (error) {
        this.emit('error', { source: 'template', error });
      }
    }
    const label = this.labelOf(item);
    const slotted = [...this.children].some(
      (child) => child.slot === `option-${item.value}`,
    );
    return html`${
        item.image
          ? html`<img
              src=${item.image}
              alt=${item.imageAlt ?? ''}
              loading="lazy"
              @error=${(event: Event) => {
                (event.target as HTMLElement).hidden = true;
              }}
            />`
          : nothing
      }
      ${item.icon ? html`<span aria-hidden="true">${item.icon}</span>` : nothing}
      ${
        item.avatar || item.person
          ? item.avatar
            ? html`<img class="avatar" src=${item.avatar} alt="" />`
            : html`<span class="avatar" aria-hidden="true"
                >${label
                  .split(/\s+/)
                  .map((word) => word[0])
                  .slice(0, 2)
                  .join('')}</span
              >`
          : nothing
      }
      ${
        this.variant === 'swatch'
          ? html`<span
              class="swatch"
              data-color=${item.color ?? ''}
              aria-hidden="true"
            ></span>`
          : nothing
      }
      <span
        class="text"
        id=${`label-${index}`}
        dir="auto"
        title=${this.truncate ? label : nothing}
        ><bdi
          >${
            slotted
              ? html`<slot name=${`option-${item.value}`}>${label}</slot>`
              : item.labelHtml
                ? safeMarkup(item.labelHtml, this.ownerDocument)
                : label
          }</bdi
        ></span
      >`;
  }

  private renderOption(
    item: WarRadioGroupOption,
    index: number,
    tabStop: WarRadioGroupOption | undefined,
    count: number,
  ): TemplateResult {
    const checked = item.value === this.value;
    const off = this.isOff(item);
    const facts = this.facts(item);
    const badge = item.recommended ? this.text('best') : item.badge;
    const reason = off ? item.disabledReason : undefined;
    const described = [
      item.description ? `description-${index}` : '',
      facts.length ? `facts-${index}` : '',
      badge ? `badge-${index}` : '',
      reason ? `reason-${index}` : '',
      item.helpText ? `help-${index}` : '',
      item.tooltip && this.tip === item.value ? `tip-${index}` : '',
    ]
      .filter(Boolean)
      .join(' ');
    const id = this.optionId?.(item);
    const show = () => {
      if (item.tooltip) this.tip = item.value;
    };
    const hide = () => {
      if (this.tip === item.value) this.tip = '';
    };
    return html`<div class="item" @mouseenter=${show} @mouseleave=${hide}>
      <label
        part=${checked ? 'option option-checked' : 'option'}
        id=${id ?? nothing}
        data-testid=${
          this.testId ? `${this.testId}-option-${item.value}` : nothing
        }
        data-state=${checked ? 'checked' : 'unchecked'}
        data-tone=${this.palette ? tones[index % tones.length] : nothing}
        ?data-checked=${checked}
        ?data-disabled=${off}
      >
        <input
          type="radio"
          name="option"
          .value=${item.value}
          .checked=${live(checked)}
          ?disabled=${off && !reason}
          aria-disabled=${off || this.readOnly ? 'true' : nothing}
          tabindex=${item === tabStop ? 0 : -1}
          aria-posinset=${index + 1}
          aria-setsize=${count}
          aria-keyshortcuts=${
            this.shortcuts && index < 9 ? String(index + 1) : nothing
          }
          aria-labelledby=${`label-${index}`}
          aria-describedby=${described || nothing}
          @focus=${() => {
            this.active = item.value;
            show();
            this.interact('focus');
            this.requestUpdate();
          }}
          @blur=${hide}
          @click=${(event: MouseEvent) => {
            if (off || this.readOnly || this.busy) event.preventDefault();
            else if (checked) this.choose(item.value);
          }}
          @change=${(event: Event) => {
            event.stopPropagation();
            this.choose(item.value);
          }}
        />
        ${
          this.shortcuts && this.showHints && index < 9
            ? html`<kbd aria-hidden="true">${index + 1}</kbd>`
            : nothing
        }
        <span class="body">
          ${this.content(item, index, checked)}
          ${
            badge
              ? html`<span class="badge" id=${`badge-${index}`}>${badge}</span>`
              : nothing
          }
          ${
            item.description
              ? html`<span
                  class="description"
                  part="description"
                  id=${`description-${index}`}
                  >${item.description}</span
                >`
              : nothing
          }
          ${
            facts.length
              ? html`<span class="note numbers" id=${`facts-${index}`}
                  >${facts.join(' · ')}</span
                >`
              : nothing
          }
          ${
            item.features
              ? html`<span class="note"
                  >${item.features.map(
                    (feature) => html`<span class="note">✓ ${feature}</span>`,
                  )}</span
                >`
              : nothing
          }
          ${
            reason
              ? html`<span class="note" id=${`reason-${index}`}
                  >${reason}</span
                >`
              : nothing
          }
          ${
            item.helpText
              ? html`<span class="note" id=${`help-${index}`}
                  >${item.helpText}</span
                >`
              : nothing
          }
        </span>
      </label>
      ${
        item.tooltip && this.tip === item.value
          ? html`<div
              class="tooltip"
              part="tooltip"
              role="tooltip"
              id=${`tip-${index}`}
            >
              ${item.tooltip}
            </div>`
          : nothing
      }
      ${
        checked && item.content
          ? html`<div class="reveal">${item.content}</div>`
          : nothing
      }
      ${
        item.media
          ? item.media.type === 'audio'
            ? html`<audio
                controls
                preload="none"
                src=${item.media.src}
                aria-label=${this.labelOf(item)}
              ></audio>`
            : html`<video
                controls
                preload="none"
                src=${item.media.src}
                aria-label=${this.labelOf(item)}
              ></video>`
          : nothing
      }
    </div>`;
  }

  private renderList(): unknown {
    const items = this.visible;
    const enabled = items.filter((item) => !this.isOff(item));
    const focused = this.selectOnFocus
      ? undefined
      : enabled.find((item) => item.value === this.active);
    const tabStop =
      focused ??
      enabled.find((item) => item.value === this.value) ??
      enabled[0];
    const option = (item: WarRadioGroupOption) =>
      this.renderOption(item, items.indexOf(item), tabStop, items.length);
    if (this.virtual) {
      const size = 30;
      const start = Math.min(
        this.scrollStart,
        Math.max(items.length - size, 0),
      );
      const slice = items.slice(start, start + size);
      return html`<div
          class="spacer"
          data-space=${start * this.itemHeight}
        ></div>
        ${repeat(slice, (item) => item.value, option)}
        <div
          class="spacer"
          data-space=${
            Math.max(items.length - start - size, 0) * this.itemHeight
          }
        ></div>`;
    }
    const groups = new Map<string, WarRadioGroupOption[]>();
    for (const item of items) {
      const name = item.group ?? '';
      groups.set(name, [...(groups.get(name) ?? []), item]);
    }
    if (groups.size === 1 && groups.has(''))
      return repeat(items, (item) => item.value, option);
    return [...groups].map(([name, list], at) => {
      if (!name) return list.map(option);
      const closed = this.collapsed.has(name);
      return html`<div
        class="set"
        role="group"
        aria-labelledby=${`group-${at}`}
      >
        <button
          type="button"
          class="heading"
          part="heading"
          id=${`group-${at}`}
          aria-expanded=${closed ? 'false' : 'true'}
          @click=${() => {
            const next = new Set(this.collapsed);
            if (!next.delete(name)) next.add(name);
            this.collapsed = next;
          }}
        >
          ${name}
        </button>
        ${closed ? nothing : list.map(option)}
      </div>`;
    });
  }

  private renderExtras(): unknown {
    const selected = this.selected;
    const preview = selected?.preview;
    return html`
      ${
        this.allowOther && this.value === radioGroupOtherValue
          ? html`<input
              class="other"
              type="text"
              aria-label=${this.text('otherInput')}
              .value=${this.otherText}
              ?readonly=${this.readOnly}
              ?disabled=${this.effectivelyDisabled}
              @change=${(event: Event) => event.stopPropagation()}
              @input=${(event: Event) => {
                this.otherText = (event.target as HTMLInputElement).value;
              }}
            />`
          : nothing
      }
      ${
        [...this.children].some(
          (child) => child.slot === `reveal-${this.value}`,
        )
          ? html`<div class="reveal">
              <slot name=${`reveal-${this.value}`}></slot>
            </div>`
          : nothing
      }
      ${
        this.pending !== undefined
          ? html`<div
              class="confirm"
              role="alertdialog"
              aria-label=${this.text('confirm')}
            >
              ${this.text('confirm')}
              <button
                type="button"
                data-action="accept"
                @click=${() => {
                  const value = this.pending as string;
                  this.pending = undefined;
                  this.apply(value);
                  this.focus();
                }}
              >
                ${this.text('accept')}
              </button>
              <button
                type="button"
                data-action="cancel"
                @click=${() => {
                  this.pending = undefined;
                  this.focus();
                }}
              >
                ${this.text('cancel')}
              </button>
            </div>`
          : nothing
      }
      ${
        this.preview
          ? html`<div class="state" part="preview" aria-live="polite">
              ${
                selected && this.previewTemplate
                  ? this.previewTemplate(selected)
                  : (preview ?? this.labelOf(selected))
              }
            </div>`
          : nothing
      }
      ${
        this.summary || this.summaryTemplate
          ? html`<output part="summary" id="summary"
              >${
                this.summaryTemplate
                  ? this.summaryTemplate(selected)
                  : selected
                    ? this.text('selected', { label: this.labelOf(selected) })
                    : ''
              }</output
            >`
          : nothing
      }
      ${this.warnings.map(
        (message) =>
          html`<div class="warning" part="warning" role="status">
            ${message}
          </div>`,
      )}
    `;
  }

  override render() {
    const items = this.visible;
    const disabled = this.effectivelyDisabled;
    const errors = this.errors;
    const showing =
      this.invalid ||
      Boolean(this.error) ||
      (errors.length > 0 &&
        (this.showError === 'always' ||
          this.submitted ||
          (this.showError === 'touched' && this.touched)));
    const hasHint =
      this.hint || [...this.children].some((child) => child.slot === 'hint');
    const described =
      [
        hasHint ? 'hint' : '',
        showing && errors.length ? 'error' : '',
        this.summary || this.summaryTemplate ? 'summary' : '',
      ]
        .filter(Boolean)
        .join(' ') || nothing;
    return html`
      ${
        this.label
          ? html`<div class="legend" part="legend" id="legend">
              ${this.pseudoLocale ? pseudo(this.label) : this.label}
            </div>`
          : nothing
      }
      ${
        hasHint
          ? this.hint
            ? html`<div
                class="hint"
                part="hint"
                id="hint"
                .textContent=${this.hint}
              ></div>`
            : html`<div class="hint" part="hint" id="hint">
                <slot name="hint"></slot>
              </div>`
          : nothing
      }
      ${
        this.presets
          ? html`<div>
              ${Object.keys(this.presets).map(
                (name) =>
                  html`<button
                    type="button"
                    data-preset=${name}
                    @click=${() => this.applyPreset(name)}
                  >
                    ${name}
                  </button>`,
              )}
            </div>`
          : nothing
      }
      ${
        this.searchable
          ? html`<input
              type="search"
              aria-label=${this.text('search')}
              .value=${this.query}
              @change=${(event: Event) => event.stopPropagation()}
              @input=${(event: Event) => {
                this.query = (event.target as HTMLInputElement).value;
                this.interact('search');
              }}
            />`
          : nothing
      }
      ${this.lowLabel ? html`<span class="note">${this.lowLabel}</span>` : nothing}
      <div
        class=${this.virtual ? 'options scroller' : 'options'}
        part="group"
        role="radiogroup"
        data-testid=${this.testId ? `${this.testId}-group` : nothing}
        aria-labelledby=${this.label ? 'legend' : nothing}
        aria-label=${
          this.label ? nothing : (this.getAttribute('aria-label') ?? nothing)
        }
        aria-describedby=${described}
        aria-orientation=${
          this.variant === 'segmented' || this.variant === 'scale'
            ? 'horizontal'
            : this.orientation
        }
        aria-required=${this.required ? 'true' : nothing}
        aria-disabled=${disabled ? 'true' : nothing}
        aria-readonly=${this.readOnly ? 'true' : nothing}
        aria-invalid=${showing ? 'true' : nothing}
        aria-busy=${this.busy || this.loading ? 'true' : nothing}
        @keydown=${(event: KeyboardEvent) => this.handleKey(event)}
        @focusout=${(event: FocusEvent) => {
          if (this.renderRoot.contains(event.relatedTarget as Node)) return;
          this.isTouched = true;
          this.requestUpdate();
        }}
        @scroll=${(event: Event) => {
          this.scrollStart = Math.max(
            Math.floor((event.target as Element).scrollTop / this.itemHeight) -
              3,
            0,
          );
        }}
      >
        ${this.loading ? nothing : this.renderList()}
      </div>
      ${this.highLabel ? html`<span class="note">${this.highLabel}</span>` : nothing}
      ${
        this.loading
          ? html`<div class="state" role="status">${this.text('loading')}</div>`
          : this.errorState
            ? html`<div class="state error" role="alert">
                ${this.errorState}
                <button
                  type="button"
                  data-action="retry"
                  @click=${() => void this.retry()}
                >
                  ${this.text('retry')}
                </button>
              </div>`
            : !items.length
              ? html`<div class="state">
                  <slot name="empty"
                    >${this.text(this.query ? 'noMatch' : 'empty')}</slot
                  >
                </div>`
              : nothing
      }
      ${
        showing && errors.length
          ? html`<div class="error" part="error" id="error" role="alert">
              ${errors.map((message) => html`<div>${message}</div>`)}
            </div>`
          : nothing
      }
      ${this.renderExtras()}
      ${
        this.textAlternative === 'hidden' || this.textAlternative === 'visible'
          ? html`<pre
              class=${this.textAlternative === 'hidden' ? 'sr' : 'note'}
            >
${this.describe()}</pre>`
          : nothing
      }
      <div class="sr" aria-live="polite" role="status">
        ${this.announcement}
      </div>
      ${this.debug ? html`<pre class="note">${this.panel}</pre>` : nothing}
      <slot name="footer"></slot>
    `;
  }
}

/** Registers the group under another tag, for isolated micro-frontends. */
export function registerRadioGroupAs(
  tag: string,
  registry: CustomElementRegistry = customElements,
): void {
  if (!registry.get(tag)) registry.define(tag, class extends WarRadioGroup {});
}

defineWarElement('radio-group', WarRadioGroup);
