import {
  css,
  html,
  nothing,
  type CSSResultGroup,
  type PropertyValues,
  type TemplateResult,
} from 'lit';
import type { MessageValues } from '@warlockcode/warui-core';
import { en as kitMessages } from '@warlockcode/warui-core/i18n/messages/kit';
import type {
  BrandInput,
  BrandTheme,
  PaletteName,
} from '@warlockcode/warui-themes';
import { LiveRegionController } from '../controllers/live-region.js';
import { LocaleController } from '../controllers/locale-controller.js';
import { defaultTrueConverter } from './converters.js';
import { devWarn } from './dev-warn.js';
import { lookupMessage, registerMessages } from './messages.js';
import { pseudoLocalizeText } from './pseudo-localize.js';
import { defineWarElement } from './registration.js';
import { requireRuntimeTheme, runtimeTheme } from './runtime-theme-slot.js';
import { setForcedThemeUpdates } from './forced-theme.js';
import { buildThemeFallbackStyles, resolveTheme } from './theme-scope.js';
import { WarElement } from './war-element.js';

registerMessages('kit', 'en', kitMessages);
const sizeTargets = new Map<Element, (width: number) => void>();
let sizeObserver: ResizeObserver | undefined;

const kitStyles = css`
  :host {
    --_surface: var(--war-color-surface, var(--_theme-surface));
    --_text: var(--war-color-on-surface, var(--_theme-on-surface));
    --_border: var(--war-color-border, var(--_theme-border));
    --_accent: var(--war-color-primary, var(--_theme-primary));
    --_radius: var(--war-radius-md, 0.375rem);
    --_gap: 0.5rem;
    --_target: 2.25rem;
    color: var(--_text);
  }
  :host([size='sm']) {
    font-size: 0.875em;
  }
  :host([size='lg']) {
    font-size: 1.125em;
  }
  :host([density='compact']) {
    --_gap: 0.25rem;
    --_target: 1.75rem;
  }
  :host([density='spacious']) {
    --_gap: 1rem;
    --_target: 2.75rem;
  }
  .kit {
    font-size: calc(1em * var(--_font-scale, 1));
    font-variant-numeric: tabular-nums;
  }
  button {
    font: inherit;
    color: inherit;
    background: var(--_surface);
    border: 1px solid var(--_border);
    border-radius: var(--_radius);
    min-block-size: var(--_target);
    min-inline-size: var(--_target);
    cursor: pointer;
  }
  button:disabled {
    opacity: 0.5;
    cursor: default;
  }
  .kit[data-touch='large'] button {
    min-block-size: 2.75rem;
    min-inline-size: 2.75rem;
  }
  .sr-only {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .kit[data-motion='reduce'],
  .kit[data-motion='reduce'] * {
    transition: none !important;
    animation: none !important;
    scroll-behavior: auto !important;
  }
  @media (prefers-reduced-motion: reduce) {
    .kit[data-motion='auto'],
    .kit[data-motion='auto'] * {
      transition: none !important;
      animation: none !important;
      scroll-behavior: auto !important;
    }
  }
  @media (forced-colors: active) {
    button {
      border: 1px solid ButtonText;
    }
    :focus-visible {
      outline-color: Highlight;
    }
    [aria-current='true'],
    [aria-selected='true'] {
      outline: 2px solid Highlight;
    }
  }
  .kit[data-forced='active'] button,
  .kit[data-theme='high-contrast'] button {
    border-width: 2px;
    border-color: currentColor;
  }
`;

/**
 * Behaviour shared by composite elements: theming, localisation,
 * announcements, text alternatives, persistence and test hooks.
 */
export abstract class WarKitElement extends WarElement {
  static override styles: CSSResultGroup = [
    WarElement.styles,
    buildThemeFallbackStyles(),
    kitStyles,
  ];

  static override properties = {
    label: {},
    locale: {},
    messages: { type: Object },
    numberFormat: { attribute: false },
    dateFormat: { attribute: false },
    calendar: {},
    timeZone: { attribute: 'time-zone' },
    numberingSystem: { attribute: 'numbering-system' },
    currency: {},
    unit: {},
    unitSystem: { attribute: 'unit-system' },
    abbreviate: { type: Boolean },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale' },
    bidi: {},
    writingMode: { attribute: 'writing-mode' },
    lineHeight: { type: Number, attribute: 'line-height' },
    announce: { converter: defaultTrueConverter },
    announceLevel: { attribute: 'announce-level' },
    textAlternative: { attribute: 'text-alternative' },
    keymap: { type: Object },
    showKeymap: { type: Boolean, attribute: 'show-keymap' },
    motion: {},
    forcedColors: { attribute: 'forced-colors' },
    touchTargets: { attribute: 'touch-targets' },
    theme: {},
    brand: {},
    palette: {},
    size: { reflect: true },
    density: { reflect: true },
    fontScale: { type: Number, attribute: 'font-scale' },
    nonce: {},
    adapter: { attribute: false },
    persistKey: { attribute: 'persist-key' },
    loading: { type: Boolean },
    error: {},
    emptyContent: { attribute: 'empty-content' },
    loadFeature: { attribute: false },
    renderBudget: { type: Number, attribute: 'render-budget' },
    testid: { attribute: 'data-testid' },
    clock: { attribute: false },
  };

  declare label: string;
  declare locale: string;
  declare messages: Record<string, string> | null;
  declare numberFormat: Intl.NumberFormatOptions | null;
  declare dateFormat: Intl.DateTimeFormatOptions | null;
  declare calendar: string;
  declare timeZone: string;
  declare numberingSystem: string;
  declare currency: string;
  declare unit: string;
  declare unitSystem: 'metric' | 'imperial';
  declare abbreviate: boolean;
  declare pseudoLocale: boolean;
  declare bidi: 'auto' | 'isolate' | 'off';
  declare writingMode: 'horizontal-tb' | 'vertical-rl';
  declare lineHeight: number | null;
  declare announce: boolean;
  declare announceLevel: 'off' | 'minimal' | 'normal' | 'verbose';
  declare textAlternative: 'sr-only' | 'visible' | 'hidden';
  declare keymap: Record<string, string> | null;
  declare showKeymap: boolean;
  declare motion: 'auto' | 'reduce' | 'full';
  declare forcedColors: 'auto' | 'active';
  declare touchTargets: 'auto' | 'large';
  declare theme: 'auto' | 'light' | 'dark' | 'high-contrast';
  declare brand: string;
  declare palette: string;
  declare size: 'sm' | 'md' | 'lg';
  declare density: 'compact' | 'comfortable' | 'spacious';
  declare fontScale: number | null;
  declare nonce: string;
  declare adapter: ((source: never) => unknown) | null;
  declare persistKey: string;
  declare loading: boolean;
  declare error: string;
  declare emptyContent: string;
  declare loadFeature: (() => Promise<(host: Element) => string>) | null;
  declare renderBudget: number;
  declare testid: string | null;
  declare clock: (() => number) | null;

  private readonly localize = new LocaleController(this);
  private readonly live = new LiveRegionController(this);
  private readonly timers = new Map<string, ReturnType<typeof setTimeout>>();
  private readonly log: { type: string; at: number; detail: unknown }[] = [];
  private readonly stats: Record<string, number> = {};
  private readonly history: string[] = [];
  private thrown = '';
  private renders = 0;
  private renderStart = 0;
  private lastRenderMs = 0;
  private featureText = '';
  private featureState: 'idle' | 'loading' | 'ready' | 'failed' = 'idle';
  private brandWarned = false;
  /** Inline width of the element, as last measured. */
  protected hostWidth = 0;

  constructor() {
    super();
    this.label = '';
    this.locale = '';
    this.messages = null;
    this.numberFormat = null;
    this.dateFormat = null;
    this.calendar = '';
    this.timeZone = '';
    this.numberingSystem = '';
    this.currency = '';
    this.unit = '';
    this.unitSystem = 'metric';
    this.abbreviate = false;
    this.pseudoLocale = false;
    this.bidi = 'auto';
    this.writingMode = 'horizontal-tb';
    this.lineHeight = null;
    this.announce = true;
    this.announceLevel = 'normal';
    this.textAlternative = 'hidden';
    this.keymap = null;
    this.showKeymap = false;
    this.motion = 'auto';
    this.forcedColors = 'auto';
    this.touchTargets = 'auto';
    this.theme = 'auto';
    this.brand = '';
    this.palette = '';
    this.size = 'md';
    this.density = 'comfortable';
    this.fontScale = null;
    this.nonce = '';
    setForcedThemeUpdates(this);
    this.adapter = null;
    this.persistKey = '';
    this.loading = false;
    this.error = '';
    this.emptyContent = '';
    this.loadFeature = null;
    this.renderBudget = 16;
    this.testid = null;
    this.clock = null;
  }

  /**
   * Generates a complete theme from a few brand values. Needs
   * `@warlockcode/warui/features/runtime-theme`.
   */
  static createTheme(brand: BrandInput): BrandTheme {
    return requireRuntimeTheme('createTheme()').createTheme(brand);
  }

  /** Registers this element under another prefix or in a scoped registry. */
  static registerAs(
    this: CustomElementConstructor & { suffix: string },
    prefix: string,
    registry?: CustomElementRegistry,
  ): string {
    // A subclass, because one constructor can only be defined once.
    const Base = this as unknown as new () => HTMLElement;
    return defineWarElement(this.suffix, class extends Base {}, {
      prefix,
      registry,
    });
  }

  /** How many shared observers and observed elements exist. */
  static getSharedObserverStats(): { observers: number; targets: number } {
    return { observers: sizeObserver ? 1 : 0, targets: sizeTargets.size };
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const view = this.ownerDocument.defaultView;
    if (view?.ResizeObserver) {
      sizeObserver ??= new view.ResizeObserver((entries) => {
        for (const entry of entries)
          sizeTargets.get(entry.target)?.(entry.contentRect.width);
      });
      sizeTargets.set(this, (width) => {
        if (width === this.hostWidth) return;
        this.hostWidth = width;
        this.requestUpdate();
      });
      sizeObserver.observe(this);
      this.disposables.add(() => {
        sizeObserver?.unobserve(this);
        sizeTargets.delete(this);
        if (!sizeTargets.size) {
          sizeObserver?.disconnect();
          sizeObserver = undefined;
        }
      });
    }
    this.disposables.add(() => {
      for (const timer of this.timers.values()) clearTimeout(timer);
      this.timers.clear();
    });
  }

  /** Timers still running; zero after removal. */
  get pendingTimers(): number {
    return this.timers.size;
  }

  protected later(key: string, run: () => void, ms: number): void {
    this.cancelLater(key);
    this.timers.set(
      key,
      setTimeout(() => {
        this.timers.delete(key);
        run();
      }, ms),
    );
  }

  protected cancelLater(key: string): void {
    clearTimeout(this.timers.get(key));
    this.timers.delete(key);
  }

  /** The locale in use. */
  get language(): string {
    return this.locale || this.localize.locale;
  }

  /** A built-in text, after overrides and pseudo-localisation. */
  text(key: string, values: MessageValues = {}): string {
    const own = this.messages?.[key];
    let text: string;
    if (own === undefined) text = lookupMessage(key, this.language, values);
    else {
      text = own;
      for (const [name, value] of Object.entries(values))
        text = text.split(`{${name}}`).join(String(value));
    }
    return this.pseudoLocale
      ? pseudoLocalizeText(text, { expand: true, accent: true })
      : text;
  }

  /**
   * Draws again for a locale that was not set on the element. Languages are
   * registered synchronously (for example by importing
   * `@warlockcode/warui/locales/es`), so there is nothing to fetch.
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- subclasses pass it.
  protected loadMessages(_locale: string): void {
    this.requestUpdate();
  }

  /** Formats a number or date for the locale. */
  format(value: unknown): string {
    const numberingSystem = this.numberingSystem || undefined;
    try {
      if (value instanceof Date)
        return new Intl.DateTimeFormat(this.language, {
          calendar: this.calendar || undefined,
          numberingSystem,
          timeZone: this.timeZone || undefined,
          ...(this.dateFormat ?? { dateStyle: 'medium' }),
        }).format(value);
      if (typeof value === 'number') {
        let amount = value;
        let unit = this.unit;
        if (unit === 'kilometer' && this.unitSystem === 'imperial') {
          amount = value * 0.621371;
          unit = 'mile';
        }
        return new Intl.NumberFormat(this.language, {
          numberingSystem,
          ...(this.currency
            ? { style: 'currency', currency: this.currency }
            : unit
              ? { style: 'unit', unit, maximumFractionDigits: 1 }
              : {}),
          ...(this.abbreviate ? { notation: 'compact' } : {}),
          ...(this.numberFormat ?? {}),
        }).format(amount);
      }
      return typeof value === 'string' ? value : '';
    } catch (error) {
      this.fail(error);
      return String(value);
    }
  }

  /** Sorts labels by the rules of the locale. */
  sortLabels(labels: readonly string[]): string[] {
    const collator = new Intl.Collator(this.language, { numeric: true });
    return [...labels].sort((a, b) => collator.compare(a, b));
  }

  protected send(name: string, detail: unknown, cancelable = false): boolean {
    this.log.push({
      type: `war-${name}`,
      at: this.clock ? this.clock() : Date.now(),
      detail,
    });
    if (this.log.length > 50) this.log.shift();
    return this.emit(name, detail, { cancelable });
  }

  /** The last 50 events, for tests and debugging. */
  getEventLog(): readonly { type: string; at: number; detail: unknown }[] {
    return [...this.log];
  }

  protected count(action: string): void {
    this.stats[action] = (this.stats[action] ?? 0) + 1;
    this.send('interaction', { action });
  }

  /** Local usage counts; nothing leaves the page. */
  getStats(): Record<string, number> {
    return { ...this.stats };
  }

  protected fail(error: unknown): void {
    const message = error instanceof Error ? error.message : String(error);
    if (this.thrown === message) return;
    this.thrown = message;
    queueMicrotask(() => {
      this.send('error', { message });
      this.requestUpdate();
    });
  }

  /** Clears the error state and draws again. */
  retry(): void {
    this.thrown = '';
    this.error = '';
    this.featureState = 'idle';
    this.requestUpdate();
  }

  protected speak(
    message: string,
    level: 'minimal' | 'normal' | 'verbose' = 'normal',
  ): void {
    const order = ['off', 'minimal', 'normal', 'verbose'];
    if (
      !this.announce ||
      order.indexOf(this.announceLevel) < order.indexOf(level)
    )
      return;
    this.live.announce(message);
    this.send('announce', { message });
  }

  /** Remembers the current position, for `describeChanges()`. */
  protected remember(name: string): void {
    if (this.history.at(-1) !== name) this.history.push(name);
    if (this.history.length > 20) this.history.shift();
  }

  /** What changed since the previous step, in words. */
  describeChanges(): string {
    const [from, to] = this.history.slice(-2);
    return to === undefined
      ? this.text('kitUnchanged')
      : this.text('kitChanged', { from: from ?? '', to });
  }

  /** The content as lines of text. */
  abstract asText(): string[];

  /** The content as one sentence list. */
  describe(): string {
    return this.asText().join('. ') || this.text('kitEmpty');
  }

  /** Reads a value saved under `persist-key`. */
  protected load<T>(fallback: T, suffix = ''): T {
    if (!this.persistKey) return fallback;
    try {
      const raw = this.ownerDocument.defaultView?.localStorage.getItem(
        this.persistKey + suffix,
      );
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      return fallback;
    }
  }

  protected store(value: unknown, suffix = ''): void {
    if (!this.persistKey) return;
    try {
      const storage = this.ownerDocument.defaultView?.localStorage;
      if (value === null) storage?.removeItem(this.persistKey + suffix);
      else storage?.setItem(this.persistKey + suffix, JSON.stringify(value));
    } catch (error) {
      this.fail(error);
    }
  }

  /** Converts outside data with `adapter`, keeping the input when it fails. */
  protected adapt<T>(source: unknown, fallback: T): T {
    if (!this.adapter) return fallback;
    try {
      return this.adapter(source as never) as T;
    } catch (error) {
      this.fail(error);
      return fallback;
    }
  }

  /** The theme in use. */
  get resolvedTheme(): 'light' | 'dark' | 'high-contrast' {
    const view = this.ownerDocument.defaultView;
    return resolveTheme(
      this,
      this.theme,
      Boolean(view?.matchMedia?.('(prefers-color-scheme: dark)').matches),
    );
  }

  /**
   * The tokens of the current theme as CSS text. Needs
   * `@warlockcode/warui/features/runtime-theme`.
   */
  exportTokens(scope = ':root'): string {
    return requireRuntimeTheme('exportTokens()').exportTokens(
      this.resolvedTheme,
      scope,
    );
  }

  /**
   * Colours of the chosen palette. Needs
   * `@warlockcode/warui/features/runtime-theme`.
   */
  swatches(count: number): string[] {
    return requireRuntimeTheme('swatches()').colorScale(
      (this.palette || 'okabe-ito') as PaletteName,
      count,
    );
  }

  /** Render count and time of the last render, for the frame budget. */
  getDiagnostics(): {
    renders: number;
    lastRenderMs: number;
    withinBudget: boolean;
  } {
    return {
      renders: this.renders,
      lastRenderMs: Math.round(this.lastRenderMs * 100) / 100,
      withinBudget: this.lastRenderMs <= this.renderBudget,
    };
  }

  /** Content produced by `loadFeature`, fetched once on first use. */
  async useFeature(): Promise<string> {
    if (!this.loadFeature || this.featureState === 'ready')
      return this.featureText;
    this.featureState = 'loading';
    this.requestUpdate();
    try {
      this.featureText = (await this.loadFeature())(this);
      this.featureState = 'ready';
    } catch (error) {
      this.featureState = 'failed';
      this.fail(error);
    }
    this.requestUpdate();
    return this.featureText;
  }

  /** Classes, direction and appearance of the root of the template. */
  protected kit(body: unknown, part = 'base'): TemplateResult {
    let brand = '';
    const generator = this.brand ? runtimeTheme() : undefined;
    if (generator) {
      try {
        brand = Object.entries(
          generator.createTheme({ color: this.brand }).tokens,
        )
          .map(([name, value]) => `${name}:${value}`)
          .join(';');
      } catch (error) {
        this.fail(error);
      }
    } else if (this.brand && !this.brandWarned) {
      this.brandWarned = true;
      devWarn(
        this.localName,
        "`brand` is ignored until '@warlockcode/warui/features/runtime-theme' is imported.",
      );
    }
    if (this.fontScale) brand += `;--_font-scale:${this.fontScale}`;
    if (this.lineHeight) brand += `;line-height:${this.lineHeight}`;
    if (this.writingMode !== 'horizontal-tb')
      brand += `;writing-mode:${this.writingMode}`;
    return html`<div
      class="kit base"
      part=${part}
      dir=${this.direction}
      lang=${this.language}
      data-theme=${this.resolvedTheme}
      data-motion=${this.motion}
      data-forced=${this.forcedColors}
      data-touch=${this.touchTargets}
      style=${brand || nothing}
    >
      ${body}
    </div>`;
  }

  /** Wraps user text so mixed directions do not reorder the page. */
  protected isolate(text: string): TemplateResult | string {
    return this.bidi === 'off' ? text : html`<bdi>${text}</bdi>`;
  }

  /** Loading, error and empty states; returns null when content can show. */
  protected renderStatus(empty: boolean): TemplateResult | null {
    if (this.error)
      return html`<div part="error" role="alert">
        ${this.error}
        <button type="button" @click=${() => this.retry()}>
          ${this.text('kitRetry')}
        </button>
      </div>`;
    if (this.loading)
      return html`<div part="loading" role="status">
        ${this.text('kitLoading')}
      </div>`;
    if (empty)
      return html`<div part="empty">
        <slot name="empty">${this.emptyContent || this.text('kitEmpty')}</slot>
      </div>`;
    return null;
  }

  /** Text version, key list and lazy feature output. */
  protected renderExtras(): TemplateResult {
    return html`${
      this.textAlternative === 'hidden'
        ? nothing
        : html`<ol
            part="text-alternative"
            class=${this.textAlternative === 'sr-only' ? 'sr-only' : ''}
            aria-label=${this.text('kitAsText')}
          >
            ${this.asText().map((line) => html`<li>${line}</li>`)}
          </ol>`
    }
    ${
      this.showKeymap
        ? html`<dl part="keymap" aria-label=${this.text('kitKeys')}>
            ${Object.entries(this.keys).map(
              ([key, action]) =>
                html`<dt><kbd>${key}</kbd></dt>
                  <dd>${action}</dd>`,
            )}
          </dl>`
        : nothing
    }
    ${
      this.featureState === 'idle'
        ? nothing
        : html`<output part="feature"
            >${
              this.featureState === 'loading'
                ? this.text('kitLoading')
                : this.featureState === 'failed'
                  ? this.text('kitFailed')
                  : this.featureText
            }</output
          >`
    }`;
  }

  /** Default keys of the element, as key to action. */
  protected get defaultKeys(): Record<string, string> {
    return {};
  }

  /** Keys the element answers to; `keymap` overrides them by key. */
  get keys(): Record<string, string> {
    const keys = { ...this.defaultKeys, ...this.keymap };
    for (const [key, action] of Object.entries(keys))
      if (!action) delete keys[key];
    return keys;
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- subclasses read it.
  protected override willUpdate(_changed?: PropertyValues): void {
    this.renderStart = globalThis.performance?.now() ?? 0;
  }

  protected override updated(changed: PropertyValues): void {
    // An explicit `locale` may use texts registered after this update.
    if (changed.has('locale') && this.locale)
      void Promise.resolve().then(() => this.requestUpdate());
    this.renders++;
    this.lastRenderMs = (globalThis.performance?.now() ?? 0) - this.renderStart;
    if (this.testid) this.setAttribute('data-testid', this.testid);
  }
}
