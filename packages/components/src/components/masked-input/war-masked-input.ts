import { palettes } from '@warlockcode/warui-themes';
import { css, html, nothing, type PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { westernDigits } from '../text-box/text-box-extras.js';
import { filterCharacters, transformCase } from '../text-box/text-box-logic.js';
import { WarTextBox } from '../text-box/war-text-box.js';
import {
  applySlots,
  bestMask,
  compileMask,
  explainMask,
  remainingPattern,
  sanitizeText,
  stripAccents,
  type MaskSlot,
  type MaskState,
  type WarMaskedInputBlocks,
  type WarMaskedInputDefinitions,
} from './mask-engine.js';
import {
  cardBrand,
  luhn,
  phoneCountry,
  presets,
  type WarMaskedInputPreset,
  type WarMaskedInputPresetContext,
} from './mask-presets.js';
import { en as maskedInputEnglish } from '@warlockcode/warui-core/i18n/messages/masked-input';
import { registerMessages } from '../../base/messages.js';

registerMessages('masked-input', 'en', maskedInputEnglish);

export type WarMaskedInputState = 'empty' | 'partial' | 'complete';
export type WarMaskedInputSubmit = 'masked' | 'raw' | 'typed';
export type WarMaskedInputCopyPolicy = '' | 'masked' | 'raw' | 'none';
export type WarMaskedInputValidator = (
  value: string,
  raw: string,
) => string | undefined;
export type WarMaskedInputDispatch = (
  raw: string,
  masks: readonly string[],
) => string;
export type WarMaskedInputStorage = Pick<
  Storage,
  'getItem' | 'setItem' | 'removeItem'
>;

export interface WarMaskedInputDetail {
  value: string;
  raw: string;
  typed: unknown;
}

export interface WarMaskedInputDefinition {
  mask: string;
  preset: string;
  country: string;
  idType: string;
  groups: string;
  required: boolean;
}

export interface WarMaskedInputSnapshot extends WarMaskedInputDetail {
  state: WarMaskedInputState;
  mask: string;
  valid: boolean;
  errors: string[];
}

const separatorsOnly = /[^\p{L}\p{Nd}]/gu;

/** Swaps neighbouring digits until the check digit passes. */
function swappedFix(display: string, raw: string): string {
  if (luhn(raw)) return '';
  for (let i = 0; i + 1 < raw.length; i++) {
    const next = raw.slice(0, i) + raw[i + 1] + raw[i] + raw.slice(i + 2);
    if (next !== raw && luhn(next)) return next;
  }
  return '';
}

/**
 * A text field that formats and checks what is typed against a pattern or a
 * preset, keeping the masked text, the raw characters and a typed value.
 * @tag war-masked-input
 * @fires war-complete - The pattern was filled. Detail: `{ value, raw, typed }`.
 * @fires war-paste - Text was pasted. Detail: `{ pasted, kept }`.
 * @fires war-mode-change - Insert or overwrite editing changed. Detail: `{ mode }`.
 * @fires war-error - A host function threw. Detail: `{ message }`.
 * @csspart placeholder - Ghost text of the remaining pattern.
 * @csspart boxes - Box per character layout.
 * @csspart format-hint - Plain words explanation of the mask.
 * @csspart preview - Formatted preview.
 * @csspart suggestion - Suggested correction button.
 * @csspart lock - Locked notice.
 * @csspart debug - Diagnostics panel.
 */
export class WarMaskedInput extends WarTextBox {
  static override properties = {
    ...WarTextBox.properties,
    preset: {},
    country: {},
    idType: { attribute: 'id-type' },
    decimals: { type: Number },
    currency: {},
    unit: {},
    groups: {},
    min: { type: Number },
    max: { type: Number },
    maskDefinitions: { attribute: false },
    blocks: { attribute: false },
    dispatch: { attribute: false },
    placeholderChar: { attribute: 'placeholder-char' },
    ghost: { type: Boolean, reflect: true },
    normalizeAccents: { type: Boolean, attribute: 'normalize-accents' },
    noSanitize: { type: Boolean, attribute: 'no-sanitize' },
    includeAffixes: { type: Boolean, attribute: 'include-affixes' },
    submitValue: { attribute: 'submit-value' },
    editMode: { attribute: 'edit-mode', reflect: true },
    keepSlots: { type: Boolean, attribute: 'keep-slots' },
    stepKeys: { type: Boolean, attribute: 'step-keys' },
    autoAdvance: { type: Boolean, attribute: 'auto-advance' },
    undoGroupMs: { type: Number, attribute: 'undo-group-ms' },
    validators: { attribute: false },
    secret: { type: Boolean, reflect: true },
    revealTimeout: { type: Number, attribute: 'reveal-timeout' },
    visibleChars: { type: Number, attribute: 'visible-chars' },
    copyPolicy: { attribute: 'copy-policy' },
    lockedUntil: { type: Number, attribute: 'locked-until' },
    suggestFix: { attribute: false },
    preview: {},
    palette: { reflect: true },
    calendar: {},
    timeZone: { attribute: 'time-zone' },
    remainingMessages: { attribute: false },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale' },
    labelWritingMode: { attribute: 'label-writing-mode', reflect: true },
    layout: { reflect: true },
    align: { reflect: true },
    tabularNums: { type: Boolean, attribute: 'tabular-nums', reflect: true },
    feedbackAnimation: { attribute: 'feedback-animation', reflect: true },
    motion: { reflect: true },
    autoWidth: { type: Boolean, attribute: 'auto-width', reflect: true },
    describe: { type: Boolean },
    announceLevel: { attribute: 'announce-level' },
    persistKey: { attribute: 'persist-key' },
    draftTtl: { type: Number, attribute: 'draft-ttl' },
    draftStorage: { attribute: false },
    debug: { type: Boolean },
    escapeReverts: { type: Boolean, attribute: 'escape-reverts' },
    clock: { attribute: false },
    spoken: { state: true },
    seconds: { state: true },
  };

  static override styles = [
    ...WarTextBox.styles,
    css`
      :host {
        position: relative;
      }
      :host([auto-width]) {
        display: inline-block;
      }
      :host([auto-width]) [part='input'] {
        flex: none;
        width: auto;
      }
      :host([align='center']) [part='input'] {
        text-align: center;
      }
      :host([align='end']) [part='input'] {
        text-align: end;
      }
      :host([tabular-nums]) [part='input'] {
        font-variant-numeric: tabular-nums;
        letter-spacing: var(--war-masked-input-letter-spacing, 0.05em);
      }
      [part='input'] {
        caret-color: var(--war-masked-input-caret-color, auto);
      }
      :host([palette]) .cell {
        border-block-end-width: 4px;
      }
      :host([palette]) .cell[data-group='0'] {
        border-block-end-color: var(--war-palette-1);
      }
      :host([palette]) .cell[data-group='1'] {
        border-block-end-color: var(--war-palette-2);
      }
      :host([palette]) .cell[data-group='2'] {
        border-block-end-color: var(--war-palette-3);
      }
      :host([palette]) .cell[data-group='3'] {
        border-block-end-color: var(--war-palette-4);
      }
      :host([label-writing-mode='vertical-rl']) :is([part='label'], .extra) {
        writing-mode: vertical-rl;
        line-height: 1.8;
      }
      :host([label-writing-mode='vertical-lr']) :is([part='label'], .extra) {
        writing-mode: vertical-lr;
        line-height: 1.8;
      }
      [part='input']::selection {
        background: var(--war-masked-input-selection-background, Highlight);
        color: var(--war-masked-input-selection-color, HighlightText);
      }
      :host([ghost]) [part='input'],
      :host([ghost]) .ghost,
      :host(:is([layout='boxes'], [layout='segments'])) .cell {
        font-family: var(--war-masked-input-mono-font, ui-monospace, monospace);
      }
      .ghost {
        position: absolute;
        pointer-events: none;
        white-space: pre;
        user-select: none;
        color: var(--war-masked-input-ghost-color, GrayText);
      }
      .ghost i {
        font-style: normal;
        visibility: hidden;
      }
      :host(:is([layout='boxes'], [layout='segments'])) [part='input'] {
        opacity: 0;
      }
      .boxes {
        position: absolute;
        pointer-events: none;
        display: flex;
        gap: var(--war-masked-input-box-gap, 4px);
        align-items: center;
      }
      .cell {
        box-sizing: border-box;
        min-width: var(--war-masked-input-box-size, 1.6em);
        height: var(--war-masked-input-box-size, 1.6em);
        display: grid;
        place-items: center;
        border: 1px solid currentColor;
        border-radius: var(--war-radius-sm, 4px);
      }
      :host([layout='segments']) .cell {
        padding-inline: 0.4em;
      }
      .cell[data-literal] {
        border-color: transparent;
        min-width: 0.6em;
      }
      :host(:focus-within) .cell[data-active] {
        outline: 2px solid var(--war-color-focus, Highlight);
      }
      .extra {
        font-size: 0.875em;
        margin-block-start: 4px;
      }
      pre.extra {
        overflow: auto;
        max-height: 12em;
      }
      .sr {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      :host([data-feedback='shake']) [part='field'] {
        animation: war-mask-shake
          var(--war-masked-input-feedback-duration, 0.3s);
      }
      :host([data-feedback='pulse']) [part='field'] {
        animation: war-mask-pulse
          var(--war-masked-input-feedback-duration, 0.3s);
      }
      @keyframes war-mask-shake {
        25% {
          translate: -4px 0;
        }
        75% {
          translate: 4px 0;
        }
      }
      @keyframes war-mask-pulse {
        50% {
          outline: 3px solid var(--war-color-danger, Mark);
        }
      }
      :host([motion='reduce']) [part='field'] {
        animation: none;
      }
      @media (prefers-reduced-motion: reduce) {
        :host(:not([motion='full'])) [part='field'] {
          animation: none;
        }
      }
      @media (forced-colors: active) {
        .cell {
          border-color: CanvasText;
        }
        .cell[data-literal] {
          border-color: Canvas;
        }
      }
    `,
  ];

  /** Name of a built-in or registered format, such as `phone` or `card`. */
  declare preset: string;
  declare country: string;
  declare idType: string;
  declare decimals: number | undefined;
  declare currency: string;
  declare unit: string;
  /** Lengths of serial key groups, such as `5-5-5`. */
  declare groups: string;
  declare min: number | undefined;
  declare max: number | undefined;
  /** Extra placeholder characters and the characters each accepts. */
  declare maskDefinitions: WarMaskedInputDefinitions | undefined;
  declare blocks: WarMaskedInputBlocks | undefined;
  /** Chooses one of `masks` from what is typed. */
  declare dispatch: WarMaskedInputDispatch | undefined;
  declare placeholderChar: string;
  declare ghost: boolean;
  declare normalizeAccents: boolean;
  declare noSanitize: boolean;
  declare includeAffixes: boolean;
  declare submitValue: WarMaskedInputSubmit;
  declare editMode: 'insert' | 'overwrite';
  /** Deleting leaves the position empty instead of shifting the text left. */
  declare keepSlots: boolean;
  /** Arrow up and down step the number under the caret. */
  declare stepKeys: boolean;
  declare autoAdvance: boolean;
  declare undoGroupMs: number;
  declare validators: readonly WarMaskedInputValidator[] | undefined;
  declare secret: boolean;
  declare revealTimeout: number;
  /** While not focused, only this many final characters are readable. */
  declare visibleChars: number | undefined;
  declare copyPolicy: WarMaskedInputCopyPolicy;
  /** Epoch milliseconds until which the host locked the field. */
  declare lockedUntil: number | undefined;
  declare suggestFix: ((value: string, raw: string) => string) | undefined;
  /** Template with `{value}`, `{raw}` and `{typed}`, shown under the field. */
  declare preview: string;
  declare layout: '' | 'boxes' | 'segments';
  declare align: '' | 'start' | 'center' | 'end';
  declare tabularNums: boolean;
  declare feedbackAnimation: '' | 'shake' | 'pulse';
  declare motion: 'auto' | 'reduce' | 'full';
  declare autoWidth: boolean;
  /** Shows the mask explained in plain words. */
  declare describe: boolean;
  declare announceLevel: 'off' | 'polite';
  declare persistKey: string;
  declare draftTtl: number;
  declare draftStorage: WarMaskedInputStorage | undefined;
  declare debug: boolean;
  declare escapeReverts: boolean;
  /** Source of the current time, replaceable in tests. */
  declare clock: (() => number) | undefined;
  /** Colours the boxes of each group with a colour-blind safe palette. */
  declare palette: '' | 'categorical' | 'sequential' | 'diverging';
  /** Calendar used by the `{date}` token of `preview`, such as `islamic`. */
  declare calendar: string;
  declare timeZone: string;
  /** Plural forms of the characters left, e.g. `{ one: '{count} left' }`. */
  declare remainingMessages:
    Partial<Record<Intl.LDMLPluralRule, string>> | undefined;
  /** Lengthens and brackets own texts, to find clipping before translating. */
  declare pseudoLocale: boolean;
  /** Writing mode of the label and the hint texts. */
  declare labelWritingMode: '' | 'vertical-rl' | 'vertical-lr';
  declare private spoken: string;
  declare private seconds: number;

  private readonly i18n = new LocalizeController(this);
  private lastEdit = -Infinity;
  private stepping = false;
  private lastState: WarMaskedInputState = 'empty';
  private log: string[] = [];
  private stats = { focus: 0, blur: 0, complete: 0, reject: 0 };
  private change = '';
  private failure = '';
  private revealTimer?: ReturnType<typeof setTimeout>;
  private lockTimer?: ReturnType<typeof setInterval>;
  private feedbackTimer?: ReturnType<typeof setTimeout>;
  private committedText = '';
  private restored = false;
  private wired = false;

  constructor() {
    super();
    this.preset = '';
    this.country = '';
    this.idType = 'us-ssn';
    this.currency = 'USD';
    this.unit = '';
    this.groups = '4-4-4';
    this.placeholderChar = '_';
    this.ghost = false;
    this.normalizeAccents = false;
    this.noSanitize = false;
    this.includeAffixes = false;
    this.submitValue = 'masked';
    this.editMode = 'insert';
    this.keepSlots = false;
    this.stepKeys = false;
    this.autoAdvance = false;
    this.undoGroupMs = 500;
    this.secret = false;
    this.revealTimeout = 0;
    this.copyPolicy = '';
    this.preview = '';
    this.palette = '';
    this.calendar = '';
    this.timeZone = '';
    this.pseudoLocale = false;
    this.labelWritingMode = '';
    this.layout = '';
    this.align = '';
    this.tabularNums = false;
    this.feedbackAnimation = '';
    this.motion = 'auto';
    this.autoWidth = false;
    this.describe = false;
    this.announceLevel = 'polite';
    this.persistKey = '';
    this.draftTtl = 86_400_000;
    this.debug = false;
    this.escapeReverts = false;
    this.spoken = '';
    this.seconds = 0;
    this.addEventListener('focusin', () => {
      this.stats.focus++;
      this.committedText = this.value;
    });
    this.addEventListener('focusout', () => this.stats.blur++);
  }

  /** Name, value, position and state of every editable position. */
  segments(): {
    position: number;
    setSize: number;
    name: string;
    value: string;
    state: 'filled' | 'current' | 'empty';
  }[] {
    const chars = Array.from(this.value);
    const editable = this.slotsFor()
      .map((slot, at) => ({ slot, at }))
      .filter(({ slot }) => slot.token);
    const current = editable.find(({ at }) => at >= chars.length)?.at;
    return editable.map(({ slot, at }, index) => ({
      position: index + 1,
      setSize: editable.length,
      name: slot.token!.label ?? 'character',
      value: chars[at] ?? '',
      state:
        at < chars.length ? 'filled' : at === current ? 'current' : 'empty',
    }));
  }

  private pseudo(text: string): string {
    if (!this.pseudoLocale) return text;
    const accented = text.replace(/[aeiou]/g, (c) =>
      ({ a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú' })[c]!.repeat(2),
    );
    return `[${accented}]`;
  }

  private formattedDate(): string {
    const typed: unknown = this.typedValue;
    if (!(typed instanceof Date) || Number.isNaN(typed.getTime())) return '';
    try {
      return new Intl.DateTimeFormat(this.i18n.locale, {
        dateStyle: 'full',
        calendar: this.calendar || undefined,
        timeZone: this.timeZone || undefined,
      }).format(typed);
    } catch {
      return '';
    }
  }

  private renderRemaining() {
    const forms = this.remainingMessages;
    if (!forms) return nothing;
    const count = this.segments().filter((s) => s.state !== 'filled').length;
    const rule = new Intl.PluralRules(this.i18n.locale).select(count);
    const text = forms[rule] ?? forms.other ?? '';
    return html`<div class="extra" part="remaining">
      ${this.pseudo(text.replace('{count}', String(count)))}
    </div>`;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.lockedUntil) this.requestUpdate('lockedUntil');
    if (this.wired || !this.renderRoot) return;
    this.wired = true;
    const root = this.renderRoot as ShadowRoot;
    root.addEventListener(
      'keydown',
      (e) => this.onKey(e as KeyboardEvent),
      true,
    );
    root.addEventListener(
      'paste',
      (e) => this.onPaste(e as ClipboardEvent),
      true,
    );
    for (const type of ['copy', 'cut'])
      root.addEventListener(
        type,
        (e) => this.onCopy(e as ClipboardEvent),
        true,
      );
  }

  override disconnectedCallback(): void {
    clearTimeout(this.revealTimer);
    clearTimeout(this.feedbackTimer);
    clearInterval(this.lockTimer);
    this.lockTimer = undefined;
    super.disconnectedCallback();
  }

  /* ---------- Formats ---------- */

  private get spec(): WarMaskedInputPreset | undefined {
    return presets[this.preset];
  }

  private get context(): WarMaskedInputPresetContext {
    const own = this.value ?? '';
    return {
      locale: this.i18n.locale,
      country: (this.preset === 'phone' && phoneCountry(own)) || this.country,
      brand: cardBrand(own.replace(/\D/g, '')),
      idType: this.idType,
      decimals: this.decimals,
      currency: this.currency,
      unit: this.unit,
      groups: this.groups,
      min: this.min,
      max: this.max,
      now: new Date(this.now),
    };
  }

  private get now(): number {
    return this.clock?.() ?? Date.now();
  }

  /** Runs a host or preset function without letting it break the field. */
  private guard<T>(run: () => T, fallback: T): T {
    try {
      return run();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (this.failure !== message) {
        this.failure = message;
        queueMicrotask(() => this.emit('error', { message }));
      }
      return fallback;
    }
  }

  /** Message of the last host function that threw. */
  get errorState(): string {
    return this.failure;
  }

  retry(): void {
    this.failure = '';
    this.write(this.value);
  }

  /** The pattern in use for the given text. */
  maskFor(text = this.value): string {
    const raw = text.replace(separatorsOnly, '');
    if (this.masks?.length)
      return this.guard(
        () =>
          this.dispatch?.(raw, this.masks!) ??
          bestMask(text, this.masks!, this.maskOptions),
        this.masks[0]!,
      );
    if (this.mask) return this.mask;
    const mask = this.spec?.mask;
    return typeof mask === 'function'
      ? this.guard(
          () => mask(raw, { ...this.context, brand: cardBrand(raw) }),
          '',
        )
      : (mask ?? '');
  }

  private get maskOptions() {
    return {
      definitions: { ...this.spec?.definitions, ...this.maskDefinitions },
      blocks: { ...this.spec?.blocks, ...this.blocks },
    };
  }

  private slotsFor(text = this.value): MaskSlot[] {
    return compileMask(this.maskFor(text), this.maskOptions);
  }

  private run(text: string, caret = text.length): MaskState {
    const format = !this.mask && !this.masks && this.spec?.format;
    if (format)
      return this.guard(() => format(text, this.context, caret), {
        display: text,
        raw: text,
        complete: false,
        rejected: '',
        caret,
      });
    const mask = this.maskFor(text);
    if (!mask)
      return { display: text, raw: text, complete: true, rejected: '', caret };
    const slots = compileMask(mask, this.maskOptions);
    const blank = this.keepSlots ? this.placeholderChar : undefined;
    const caretRaw = applySlots(text.slice(0, caret), slots, { blank }).raw
      .length;
    return applySlots(text, slots, { caretRaw, blank });
  }

  private clean(text: string): string {
    let next = this.noSanitize ? text : sanitizeText(text);
    if (this.normalizeAccents) next = stripAccents(next);
    if (this.allowedChars) next = filterCharacters(next, this.allowedChars);
    return transformCase(westernDigits(next), this.textCase);
  }

  protected override get rewrites(): boolean {
    return Boolean(this.mask || this.masks || this.preset);
  }

  protected override get maskHint(): string | undefined {
    if (this.ghost || this.layout) return undefined;
    const slots = this.slotsFor('');
    return slots.length
      ? remainingPattern('', slots, this.placeholderChar)
      : undefined;
  }

  protected override get shownText(): string {
    const keep = this.visibleChars;
    if (keep === undefined || this.matches?.(':focus-within'))
      return this.value;
    let left = this.value.replace(separatorsOnly, '').length - keep;
    return this.value.replace(/[\p{L}\p{Nd}]/gu, (char) =>
      left-- > 0 ? '•' : char,
    );
  }

  protected override shape(input: HTMLInputElement): string {
    const typed = input.value;
    if (this.composing) return typed;
    const position = input.selectionStart ?? typed.length;
    const result = this.run(
      this.clean(typed),
      this.clean(typed.slice(0, position)).length,
    );
    if (result.rejected.replace(/\s/g, '')) {
      const literals = new Set(
        this.slotsFor(result.display).map((s) => s.literal),
      );
      const refused = Array.from(result.rejected).filter(
        (c) => !literals.has(c) && !/\s/.test(c),
      );
      if (refused.length) this.reject(refused.length);
    }
    if (result.display !== typed) {
      input.value = result.display;
      input.setSelectionRange(result.caret, result.caret);
    }
    return result.display;
  }

  protected override reject(rejected: number): void {
    this.stats.reject++;
    super.reject(rejected);
    if (!this.feedbackAnimation) return;
    this.setAttribute('data-feedback', this.feedbackAnimation);
    clearTimeout(this.feedbackTimer);
    this.feedbackTimer = setTimeout(
      () => this.removeAttribute('data-feedback'),
      300,
    );
  }

  protected override write(next: string): void {
    super.write(
      next && this.rewrites ? this.run(this.clean(next)).display : next,
    );
  }

  /** The characters typed into placeholders, without literals. */
  override get rawValue(): string {
    if (!this.rewrites) return this.value;
    return this.run(this.value).raw;
  }

  /** A number, `Date` or normalised string, depending on the preset. */
  get typedValue(): unknown {
    const typed = this.spec?.typed;
    if (!this.value) return null;
    return typed
      ? this.guard(
          () => typed(this.value, this.rawValue, this.context),
          this.rawValue,
        )
      : this.rawValue;
  }

  override get maskComplete(): boolean {
    return !this.value || !this.rewrites || this.run(this.value).complete;
  }

  get completion(): WarMaskedInputState {
    if (!this.value) return 'empty';
    return this.maskComplete ? 'complete' : 'partial';
  }

  /** Detected card brand, or an empty string. */
  get brand(): string {
    return this.context.brand;
  }

  /** Detected or chosen phone country. */
  get phoneRegion(): string {
    return this.context.country;
  }

  override get errors(): string[] {
    const own = super.errors;
    if (!this.value || !this.maskComplete) return own;
    const check = this.spec?.validate;
    return [
      ...own,
      ...(check
        ? [this.guard(() => check(this.value, this.rawValue, this.context), '')]
        : []),
      ...(this.validators ?? []).map((rule) =>
        this.guard(() => rule(this.value, this.rawValue), ''),
      ),
    ].filter((item): item is string => Boolean(item));
  }

  protected override get formValue(): string {
    let next =
      this.submitValue === 'raw'
        ? this.rawValue
        : this.submitValue === 'typed'
          ? this.serialise(this.typedValue)
          : this.value;
    if (this.includeAffixes && next)
      next = `${this.prefixText}${next}${this.suffixText}`;
    return next;
  }

  private serialise(typed: unknown): string {
    if (typed instanceof Date) return typed.toISOString();
    return typeof typed === 'string' || typeof typed === 'number'
      ? String(typed)
      : '';
  }

  /* ---------- Programmatic API ---------- */

  /**
   * Sets the value through the mask. `history: true` keeps it undoable,
   * `emit: true` fires the events.
   */
  override setValue(
    next: string,
    options: { emit?: boolean; history?: boolean } = {},
  ): void {
    if (!this.stepping) {
      if (options.history) {
        this.history.push(this.value);
        this.future = [];
      } else if (!options.emit) {
        this.history = [];
        this.future = [];
      }
    }
    super.setValue(
      next && this.rewrites ? this.run(this.clean(next)).display : next,
      options,
    );
  }

  setMask(mask: string): void {
    const raw = this.rawValue;
    this.mask = mask;
    this.write(raw);
  }

  /** Places the caret after the given number of typed characters. */
  setCaret(characters: number): void {
    const position = applySlots(this.value, this.slotsFor(), {
      caretRaw: characters,
    }).caret;
    this.focus();
    this.setSelectionRange(position, position);
  }

  undo(): void {
    this.step(false);
  }

  redo(): void {
    this.step(true);
  }

  protected override step(redo: boolean): void {
    this.stepping = true;
    this.lastEdit = -Infinity;
    super.step(redo);
    this.stepping = false;
  }

  /** Plain words explanation of the current mask. */
  describeMask(): string {
    return explainMask(this.slotsFor()).text;
  }

  /** An invented value that fits the current mask. */
  exampleValue(): string {
    const sample = this.spec?.sample;
    if (typeof sample === 'function') return sample(this.context);
    return sample ?? explainMask(this.slotsFor('')).example;
  }

  /** The value as a sentence, for people who cannot see the field. */
  get textAlternative(): string {
    const name = this.label || this.getAttribute('aria-label') || 'Field';
    const shown =
      this.secret || this.visibleChars !== undefined
        ? `${this.rawValue.length} characters`
        : this.value || 'empty';
    return `${name}: ${shown}, ${this.completion}`;
  }

  /** What the last edit changed, in words. */
  describeChanges(): string {
    return this.change || 'Nothing changed';
  }

  toDefinition(): WarMaskedInputDefinition {
    return {
      mask: this.mask,
      preset: this.preset,
      country: this.country,
      idType: this.idType,
      groups: this.groups,
      required: this.required,
    };
  }

  fromDefinition(definition: Partial<WarMaskedInputDefinition>): void {
    Object.assign(this, definition);
  }

  getState(): WarMaskedInputSnapshot {
    return {
      value: this.value,
      raw: this.rawValue,
      typed: this.typedValue,
      state: this.completion,
      mask: this.maskFor(),
      valid: this.validity.valid,
      errors: this.errors,
    };
  }

  /** Names of the last 20 events the field emitted. */
  get eventLog(): readonly string[] {
    return this.log;
  }

  getStats(): Readonly<
    Record<'focus' | 'blur' | 'complete' | 'reject', number>
  > {
    return { ...this.stats };
  }

  getDiagnostics(): Record<string, unknown> {
    return {
      ...this.getState(),
      events: [...this.log],
      stats: this.getStats(),
      error: this.failure,
    };
  }

  clearDraft(): void {
    if (this.persistKey) this.storage?.removeItem(this.persistKey);
  }

  private get storage(): WarMaskedInputStorage | undefined {
    return this.draftStorage ?? globalThis.localStorage;
  }

  private saveDraft(): void {
    if (!this.persistKey || this.secret) return;
    this.guard(() => {
      if (!this.value) this.storage?.removeItem(this.persistKey);
      else
        this.storage?.setItem(
          this.persistKey,
          JSON.stringify({ value: this.value, at: this.now }),
        );
    }, undefined);
  }

  private restoreDraft(): void {
    if (this.restored || !this.persistKey || this.secret) return;
    this.restored = true;
    if (this.value) return;
    const draft = this.guard(
      () =>
        JSON.parse(this.storage?.getItem(this.persistKey) ?? 'null') as {
          value: string;
          at: number;
        } | null,
      null,
    );
    if (!draft) return;
    if (this.now - draft.at > this.draftTtl) this.clearDraft();
    else this.setValue(draft.value);
  }

  protected override emit<T>(
    name: string,
    detail: T,
    options?: { cancelable?: boolean },
  ): boolean {
    this.log = [...this.log.slice(-19), `war-${name}`];
    if (name === 'input') this.trackEdit((detail as { value: string }).value);
    if (name === 'value-change' || name === 'change') this.saveDraft();
    const extended =
      name === 'input' || name === 'value-change' || name === 'change'
        ? ({
            ...(detail as object),
            raw: this.rawValue,
            typed: this.typedValue,
          } as T)
        : detail;
    return super.emit<T>(name, extended, options);
  }

  private trackEdit(value: string): void {
    const before = this.history.at(-1) ?? '';
    let at = 0;
    while (at < value.length && value[at] === before[at]) at++;
    const delta = value.length - before.length;
    this.change = this.secret
      ? 'The value changed'
      : delta > 0
        ? `Added ${value.slice(at, at + delta)} at position ${at + 1}`
        : delta < 0
          ? `Removed ${-delta} characters at position ${at + 1}`
          : `Replaced a character at position ${at + 1}`;
    // Fast typing is one undo step.
    if (this.history.length > 1 && this.now - this.lastEdit < this.undoGroupMs)
      this.history.pop();
    this.lastEdit = this.now;
    if (this.secret) this.history = [];
    if (this.autoAdvance && this.maskComplete && value)
      queueMicrotask(() => this.neighbour(1)?.focus());
  }

  private neighbour(offset: number): WarMaskedInput | undefined {
    const group = this.closest('[data-war-segments]') ?? this.parentElement;
    const all = Array.from(
      group?.querySelectorAll<WarMaskedInput>(this.localName) ?? [],
    );
    return all[all.indexOf(this) + offset];
  }

  /* ---------- Keyboard, clipboard ---------- */

  private feed(input: HTMLInputElement): void {
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  }

  private onKey(event: KeyboardEvent): void {
    const input = event.target as HTMLInputElement;
    if (input.localName !== 'input' || event.isComposing) return;
    const start = input.selectionStart ?? 0;
    const end = input.selectionEnd ?? 0;
    const editable = !this.readonly && !this.disabled;
    const take = () => {
      event.preventDefault();
      event.stopPropagation();
    };
    if (event.key === 'Insert') {
      take();
      this.editMode = this.editMode === 'insert' ? 'overwrite' : 'insert';
      this.spoken = `${this.editMode} mode`;
      this.emit('mode-change', { mode: this.editMode });
    } else if (event.key === 'Escape' && this.escapeReverts) {
      take();
      this.setValue(this.committedText, { emit: true });
    } else if (
      this.stepKeys &&
      editable &&
      (event.key === 'ArrowUp' || event.key === 'ArrowDown')
    ) {
      if (this.stepGroup(input, start, event.key === 'ArrowUp' ? 1 : -1))
        take();
    } else if (event.key === 'Backspace' && editable && start === end) {
      if (!this.value) {
        if (this.autoAdvance) {
          take();
          this.neighbour(-1)?.focus();
        }
      } else if (
        this.rewrites &&
        start > 0 &&
        this.deleteBack(input, start, event.ctrlKey || event.altKey)
      )
        take();
    } else if (
      this.editMode === 'overwrite' &&
      editable &&
      event.key.length === 1 &&
      !event.ctrlKey &&
      !event.metaKey &&
      start === end
    ) {
      const slots = this.slotsFor();
      let at = start;
      while (slots[at] && slots[at]!.literal !== undefined) at++;
      if (at >= input.value.length) return;
      take();
      input.setRangeText(event.key, at, at + 1, 'end');
      this.feed(input);
    }
  }

  /** Removes the typed character (or group) before the caret, skipping literals. */
  private deleteBack(
    input: HTMLInputElement,
    start: number,
    group: boolean,
  ): boolean {
    const slots = this.slotsFor();
    if (!slots.length) return false;
    let at = start - 1;
    while (at >= 0 && slots[at]?.literal !== undefined) at--;
    if (at < 0) return true;
    let from = at;
    if (group)
      while (from > 0 && slots[from - 1]?.literal === undefined) from--;
    input.setRangeText(
      this.keepSlots ? this.placeholderChar.repeat(at + 1 - from) : '',
      from,
      at + 1,
      'start',
    );
    input.setSelectionRange(from, from);
    this.feed(input);
    input.setSelectionRange(from, from);
    return true;
  }

  private stepGroup(
    input: HTMLInputElement,
    caret: number,
    delta: number,
  ): boolean {
    const slots = this.slotsFor();
    const range = slots[caret]?.range ?? slots[caret - 1]?.range;
    if (!range) return false;
    const from = slots.findIndex((slot) => slot.range === range);
    if (from > this.value.length) return false;
    const current = Number(
      this.value.slice(from, from + range.width) || range.min,
    );
    const span = range.max - range.min + 1;
    const next =
      ((((current - range.min + delta) % span) + span) % span) + range.min;
    const text = String(next).padStart(range.width, '0');
    input.setRangeText(
      text,
      from,
      Math.min(from + range.width, input.value.length),
    );
    this.feed(input);
    input.setSelectionRange(from, from + range.width);
    return true;
  }

  private onPaste(event: ClipboardEvent): void {
    if (this.readonly || this.disabled) return;
    const pasted = event.clipboardData?.getData('text/plain') ?? '';
    this.emit('paste', {
      pasted,
      kept: this.run(this.clean(pasted)).display,
    });
  }

  private onCopy(event: ClipboardEvent): void {
    const policy = this.copyPolicy || (this.secret ? 'none' : 'masked');
    const input = event.target as HTMLInputElement;
    if (policy === 'masked' || input.localName !== 'input') return;
    event.preventDefault();
    if (policy === 'none') {
      this.spoken = 'maskedInputCopyBlocked';
      return;
    }
    const start = input.selectionStart ?? 0;
    const end = input.selectionEnd ?? 0;
    const raw = this.run(this.value.slice(start, end)).raw;
    event.clipboardData?.setData('text/plain', raw);
    if (event.type === 'cut' && !this.readonly) {
      input.setRangeText('', start, end, 'start');
      this.feed(input);
    }
  }

  /* ---------- Rendering ---------- */

  private get locked(): boolean {
    return (this.lockedUntil ?? 0) > this.now;
  }

  private tick = (): void => {
    this.seconds = Math.max(
      0,
      Math.ceil(((this.lockedUntil ?? 0) - this.now) / 1000),
    );
    if (this.seconds) return;
    clearInterval(this.lockTimer);
    this.lockTimer = undefined;
    this.readonly = false;
  };

  protected override willUpdate(changed: PropertyValues): void {
    if (this.secret) {
      this.type = 'password';
      this.revealable = true;
      this.autocomplete ||= 'off';
    }
    if (this.spec) {
      this.inputMode ||= this.spec.inputMode ?? '';
      this.autocomplete ||= this.spec.autocomplete ?? '';
      if (this.preset === 'currency' && !this.prefixText && !this.suffixText)
        this.prefixText = this.currency;
      if (this.preset === 'unit' && this.unit) this.suffixText = this.unit;
    }
    super.willUpdate(changed);
    const formats = [
      'mask',
      'masks',
      'preset',
      'country',
      'idType',
      'decimals',
      'groups',
      'blocks',
      'maskDefinitions',
    ];
    if (formats.some((name) => changed.has(name)) && this.value)
      this.write(this.value);
    if (changed.has('lockedUntil') && this.locked) {
      this.readonly = true;
      clearInterval(this.lockTimer);
      this.lockTimer = setInterval(this.tick, 1000);
      this.tick();
    }
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    this.restoreDraft();
    const input = this.inputElement;
    if (!input) return;
    const state = this.completion;
    if (state !== this.lastState) {
      this.lastState = state;
      this.dataset['completion'] = state;
      if (state === 'complete') {
        this.stats.complete++;
        if (this.announceLevel !== 'off') this.spoken = 'maskedInputComplete';
        this.emit<WarMaskedInputDetail>('complete', {
          value: this.value,
          raw: this.rawValue,
          typed: this.typedValue,
        });
      }
    }
    if (this.revealed && this.revealTimeout) {
      this.revealTimer ??= setTimeout(() => {
        this.revealTimer = undefined;
        this.revealed = false;
      }, this.revealTimeout);
    }
    if (this.autoWidth)
      input.size = Math.max(4, this.slotsFor().length || this.value.length);
    if (this.describe)
      input.setAttribute(
        'aria-description',
        `${this.describeMask()}. Example ${this.exampleValue()}`,
      );
    if (this.ghost || this.layout) this.place(input);
    if (this.palette)
      palettes[
        this.palette === 'categorical'
          ? 'okabe-ito'
          : this.palette === 'diverging'
            ? 'orange-blue'
            : 'blues'
      ].colors.forEach((color, index) =>
        this.style.setProperty(`--war-palette-${index + 1}`, color),
      );
  }

  private place(input: HTMLInputElement): void {
    const overlay =
      this.renderRoot.querySelector<HTMLElement>('.ghost, .boxes');
    if (!overlay) return;
    const host = this.getBoundingClientRect();
    const box = input.getBoundingClientRect();
    const style = getComputedStyle(input);
    overlay.style.left = `${box.left - host.left + parseFloat(style.paddingLeft || '0')}px`;
    overlay.style.top = `${box.top - host.top}px`;
    overlay.style.height = `${box.height}px`;
    overlay.style.lineHeight = `${box.height}px`;
    overlay.style.fontSize = style.fontSize;
  }

  private renderBoxes() {
    const slots = this.slotsFor().filter((slot) => !slot.optional);
    const chars = Array.from(this.value);
    return html`<div class="boxes" part="boxes" aria-hidden="true">
      ${slots.map(
        (slot, i) =>
          html`<span
            class="cell"
            data-group=${
              slots.slice(0, i).filter((s) => s.literal !== undefined).length %
              4
            }
            ?data-literal=${slot.literal !== undefined}
            ?data-active=${i === chars.length}
            >${this.secret && chars[i] && slot.token ? '•' : (chars[i] ?? slot.literal ?? '')}</span
          >`,
      )}
    </div>`;
  }

  private renderExtras() {
    const suggestion =
      this.touched && this.value && this.maskComplete
        ? this.guard(
            () =>
              this.suggestFix
                ? this.suggestFix(this.value, this.rawValue)
                : this.preset === 'card'
                  ? swappedFix(this.value, this.rawValue)
                  : '',
            '',
          )
        : '';
    return html`${
        this.ghost
          ? html`<span class="ghost" part="placeholder" aria-hidden="true"
              ><i>${this.value}</i
              >${remainingPattern(this.value, this.slotsFor(), this.placeholderChar)}</span
            >`
          : nothing
      }
      ${this.layout ? this.renderBoxes() : nothing}
      ${this.value ? nothing : html`<slot name="empty"></slot>`}
      ${this.renderRemaining()}
      ${
        this.describe
          ? html`<div class="extra" part="format-hint">
              <slot name="tooltip"
                >${this.pseudo(
                  `${this.describeMask()}. Example: ${this.exampleValue()}`,
                )}</slot
              >
            </div>`
          : nothing
      }
      ${
        this.preview && this.value
          ? html`<output class="extra" part="preview"
              >${this.preview.replace(
                /\{(value|raw|typed|date)\}/g,
                (_, key) =>
                  key === 'date'
                    ? this.formattedDate()
                    : key === 'value'
                      ? this.value
                      : key === 'raw'
                        ? this.rawValue
                        : this.serialise(this.typedValue),
              )}</output
            >`
          : nothing
      }
      ${
        suggestion
          ? html`<button
              type="button"
              class="extra"
              part="suggestion"
              @click=${() => this.setValue(suggestion, { emit: true, history: true })}
            >
              ${this.i18n.message('maskedInputSuggestion', { value: this.run(suggestion).display })}
            </button>`
          : nothing
      }
      ${
        this.seconds
          ? html`<div class="extra" part="lock" role="status">
              ${this.i18n.message('maskedInputLocked', { seconds: this.seconds })}
            </div>`
          : nothing
      }
      ${this.failure ? html`<div class="extra" part="failure" role="alert">${this.failure}</div>` : nothing}
      ${this.debug ? html`<pre class="extra" part="debug">${JSON.stringify(this.getDiagnostics(), null, 1)}</pre>` : nothing}
      <span class="sr" part="mask-announcer" role="status"
        >${
          this.announceLevel === 'off'
            ? ''
            : this.spoken.startsWith('maskedInput')
              ? this.i18n.message(this.spoken)
              : this.spoken
        }</span
      >`;
  }

  override render() {
    return html`${super.render()}${this.renderExtras()}`;
  }
}

defineWarElement('masked-input', WarMaskedInput);

declare global {
  interface HTMLElementTagNameMap {
    'war-masked-input': WarMaskedInput;
  }
}
