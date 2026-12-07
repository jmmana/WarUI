import { html, nothing, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { styleMap } from 'lit/directives/style-map.js';
import { defineWarElement } from '../../base/registration.js';
import {
  clamp,
  enumOr,
  WAR_APPEARANCES,
  type WarAppearance,
} from '../../base/variants.js';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { alertStyles } from './alert-styles.js';
import { SeverityContext } from './severity-context.js';
import {
  ALERT_ICONS,
  ALERT_POLITENESS,
  defineSeverity,
  knownSeverities,
  resolvedName,
  severityChanges,
  severityFor,
  type WarAlertBuiltinSeverity,
  type WarAlertSeverity,
} from './severity.js';

const DENSITIES = ['compact', 'comfortable', 'spacious'] as const;
const POSITIONS = ['start', 'end', 'top', 'bottom'] as const;
const SURFACES = ['flat', 'gradient'] as const;
const severityMessages = {
  info: 'alertInfo',
  success: 'alertSuccess',
  warning: 'alertWarning',
  error: 'alertError',
  neutral: 'alertNeutral',
} as const;
const defaultTrue = {
  fromAttribute: (value: string | null) => value !== 'false',
  toAttribute: (value: boolean) => (value ? null : 'false'),
};

export type WarAlertDensity = (typeof DENSITIES)[number];
export type WarAlertAccentPosition = (typeof POSITIONS)[number];
export type WarAlertSurface = (typeof SURFACES)[number];

const queues = new Map<string, Set<WarAlert>>();
const dismissedHistory: WarAlert[] = [];
let historyLimit = 10;

/**
 * Shows a severity-colored message with an icon and an accessible announcement.
 * @tag war-alert
 * @attr {string} severity - Built-in or registered severity. An unknown name resolves to `info`.
 * @attr {boolean} inherit-severity - Without a local severity, use the nearest `alert-severity` ancestor attribute.
 * @attr {string} appearance - Surface treatment: `filled | outlined | soft`. Defaults to `soft`.
 * @attr {string} variant - Alias of `appearance`; an explicit valid `appearance` takes precedence.
 * @attr {string} icon - Named icon (`info | check | warning | error | neutral`) or a text glyph.
 * @attr {string} icon-label - Accessible name for an informative icon. Omit for a decorative icon.
 * @attr {boolean} show-icon - Displays the icon. Set `show-icon="false"` to hide it and preserve alignment.
 * @attr {string} density - `compact | comfortable | spacious`.
 * @attr {boolean} accent - Show a severity-matched accent on the selected edge.
 * @attr {string} accent-position - `start | end | top | bottom`.
 * @attr {number} elevation - Preset shadow level, from 0 (flat) through 2.
 * @attr {boolean} shadow - Set `shadow="false"` to suppress the shadow regardless of elevation.
 * @attr {boolean} monochrome - Desaturates the severity treatment, including custom icons.
 * @attr {boolean} inverse - Swaps the foreground and background.
 * @attr {string} politeness - `polite | assertive | off` overrides the severity default.
 * @attr {string} surface - `flat | gradient` controls the background finish.
 * @attr {boolean} gradient - Enables the severity-tinted gradient when `surface` is unset.
 * @attr {boolean} status-indicator - Shows a dot for the alert's current severity.
 * @attr {string} indicator-target - Optional selector for a target in the current root or document. The property also accepts an element.
 * @attr {string} indicator-label - Gives the status dot an accessible name. Omit for a decorative dot.
 * @attr {boolean} collapsed - Hides the message while keeping the status indicator visible.
 * @attr {boolean} dismissible - Shows the Close button.
 * @attr {boolean} open - Set `open="false"` to hide the alert and remove its status indicator.
 * @slot - Alert message.
 * @slot icon - Replaces the decorative severity icon. Use `icon-label` to name an informative icon.
 * @slot actions - Actions displayed next to the alert content.
 * @csspart base - Alert surface.
 * @csspart message - Icon and live message.
 * @csspart content - Default content slot wrapper.
 * @csspart icon - Reserved icon space.
 * @csspart accent - Decorative edge indicator.
 * @csspart close - Dismiss button.
 * @csspart actions - Action slot wrapper.
 * @csspart indicator - Local status dot.
 * @cssprop --war-alert-accent-width - Width of the decorative accent.
 * @cssprop --war-alert-shadow - Overrides the elevation shadow.
 * @fires war-dismiss - Cancelable event before the alert is dismissed.
 */
export class WarAlert extends WarElement {
  static override properties = {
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
    loading: { type: Boolean, reflect: true },
    messages: { attribute: false },
    priority: { type: String },
    detailsOpen: { state: true },
    autoClose: { type: Boolean, attribute: 'auto-close' },
    duration: { type: Number },
    durationBySeverity: { attribute: false },
    pauseOnHover: { attribute: 'pause-on-hover', converter: defaultTrue },
    pauseOnFocus: { attribute: 'pause-on-focus', converter: defaultTrue },
    transitionDuration: { type: Number, attribute: 'transition-duration' },
    persistent: { type: Boolean },
    queue: { type: String },
    queuePriority: { type: Number, attribute: 'queue-priority' },
    showProgress: { type: Boolean, attribute: 'show-progress' },
    progressType: { type: String, attribute: 'progress-type' },
    historySize: { type: Number, attribute: 'history-size' },
    waiting: { state: true },
    paused: { state: true },
    lifecycle: { state: true },
  };

  static override styles = [WarElement.styles, alertStyles];

  /** Snapshot of the registered severity definitions, including the built-in levels. */
  static get severityMap(): ReadonlyMap<string, Readonly<WarAlertSeverity>> {
    return knownSeverities();
  }

  /** Registers a new severity. Invalid and duplicate registrations return false. */
  static registerSeverity(name: string, definition: WarAlertSeverity): boolean {
    return defineSeverity(name, definition);
  }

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
  declare loading: boolean;
  declare messages: string[] | undefined;
  declare priority: 'all' | 'primary' | 'auto';
  declare detailsOpen: boolean;
  declare autoClose: boolean;
  declare duration: number;
  declare durationBySeverity: { [severity: string]: number } | undefined;
  declare pauseOnHover: boolean;
  declare pauseOnFocus: boolean;
  declare transitionDuration: number;
  declare persistent: boolean;
  declare queue: string;
  declare queuePriority: number;
  declare showProgress: boolean;
  declare progressType: 'bar' | 'thin';
  declare historySize: number;
  declare private waiting: boolean;
  declare private paused: boolean;
  declare private lifecycle: 'closed' | 'entering' | 'open' | 'exiting';
  #timer: ReturnType<typeof setTimeout> | undefined;
  #exitTimer: ReturnType<typeof setTimeout> | undefined;
  #remaining = 0;
  #startedAt = 0;
  #armed = false;
  #hover = false;
  #focus = false;
  #ready = false;
  #queueName = '';

  private readonly localize = new LocalizeController(this);
  private readonly severityContext = new SeverityContext(this, () =>
    this.requestUpdate(),
  );
  private readonly iconImages = new Set<HTMLImageElement>();
  private readonly failedImages = new WeakSet<HTMLImageElement>();
  private externalIndicator?: HTMLElement;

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
    this.loading = false;
    this.messages = undefined;
    this.priority = 'all';
    this.detailsOpen = false;
    this.autoClose = false;
    this.duration = 5000;
    this.durationBySeverity = undefined;
    this.pauseOnHover = true;
    this.pauseOnFocus = true;
    this.transitionDuration = 0;
    this.persistent = false;
    this.queue = '';
    this.queuePriority = 0;
    this.showProgress = false;
    this.progressType = 'bar';
    this.historySize = 10;
    this.waiting = false;
    this.paused = false;
    this.lifecycle = 'open';
  }

  // ---- lifecycle ------------------------------------------------------------------

  /** `closed`, `entering`, `open` or `exiting`. */
  get state(): 'closed' | 'entering' | 'open' | 'exiting' {
    return this.lifecycle;
  }

  /** Milliseconds left before auto-close (0 when no timer runs). */
  get remainingTime(): number {
    if (!this.#armed) return 0;
    if (this.paused || !this.#timer) return Math.max(0, this.#remaining);
    return Math.max(0, this.#remaining - (Date.now() - this.#startedAt));
  }

  /** Alerts dismissed in this page, newest last (capped by `historySize`). */
  get history(): readonly WarAlert[] {
    return [...dismissedHistory];
  }

  /** Closes the alert (alias of `dismiss()`). */
  close(): boolean {
    return this.dismiss();
  }
  hide(): boolean {
    return this.dismiss();
  }
  show(): void {
    if (this.persistent && this.id) {
      try {
        localStorage.removeItem(`war-alert:dismissed:${this.id}`);
      } catch {
        /* storage may be unavailable */
      }
    }
    this.open = true;
  }
  toggle(): void {
    if (this.open) this.dismiss();
    else this.show();
  }
  /** Reopens the most recently dismissed alert; returns it. */
  restoreLast(): WarAlert | undefined {
    const last = dismissedHistory.pop();
    last?.show();
    return last;
  }

  private effectiveDuration(): number {
    const own = this.durationBySeverity?.[this.effectiveSeverity];
    return typeof own === 'number' ? own : this.duration;
  }

  private armTimer(): void {
    clearTimeout(this.#timer);
    this.#timer = undefined;
    const ms = this.autoClose ? this.effectiveDuration() : 0;
    if (ms <= 0) {
      this.#armed = false;
      return;
    }
    this.#armed = true;
    this.#remaining = ms;
    this.#startedAt = Date.now();
    this.syncPause();
    if (!this.paused) this.runTimer();
  }

  private runTimer(): void {
    this.#startedAt = Date.now();
    this.#timer = setTimeout(() => {
      this.#timer = undefined;
      this.dismiss();
    }, this.#remaining);
  }

  private syncPause(): void {
    const paused =
      (this.#hover && this.pauseOnHover) || (this.#focus && this.pauseOnFocus);
    if (paused === this.paused) return;
    if (paused && this.#timer) {
      this.#remaining -= Date.now() - this.#startedAt;
      clearTimeout(this.#timer);
      this.#timer = undefined;
    } else if (!paused && this.#armed && !this.#timer) this.runTimer();
    this.paused = paused;
  }

  private readonly onEnter = (): void => {
    this.#hover = true;
    this.syncPause();
  };
  private readonly onLeave = (): void => {
    this.#hover = false;
    this.syncPause();
  };
  private readonly onFocusIn = (): void => {
    this.#focus = true;
    this.syncPause();
  };
  private readonly onFocusOut = (): void => {
    this.#focus = false;
    this.syncPause();
  };

  private setLifecycle(next: 'closed' | 'entering' | 'open' | 'exiting'): void {
    if (next === this.lifecycle) return;
    const from = this.lifecycle;
    this.lifecycle = next;
    if (this.#ready) this.emit('state-change', { from, to: next });
  }

  private static refreshQueue(name: string): void {
    const set = queues.get(name);
    if (!set) return;
    const live = [...set].filter((alert) => alert.open);
    live.sort((a, b) => b.queuePriority - a.queuePriority);
    live.forEach((alert, index) => {
      alert.waiting = index > 0;
    });
    for (const alert of set) if (!alert.open) alert.waiting = false;
  }

  private syncQueue(): void {
    if (this.#queueName !== this.queue) {
      if (this.#queueName) {
        queues.get(this.#queueName)?.delete(this);
        WarAlert.refreshQueue(this.#queueName);
      }
      this.#queueName = this.queue;
      if (this.queue) {
        if (!queues.has(this.queue)) queues.set(this.queue, new Set());
        queues.get(this.queue)?.add(this);
      }
    }
    if (this.queue) WarAlert.refreshQueue(this.queue);
  }

  /** Resolved name after severity registration, optional inheritance and fallback. */
  get effectiveSeverity(): string {
    return resolvedName(this.requestedSeverity);
  }

  private get requestedSeverity(): string | undefined {
    const local = typeof this.severity === 'string' ? this.severity.trim() : '';
    return (
      local || (this.inheritSeverity ? this.severityContext.value : undefined)
    );
  }

  override connectedCallback(): void {
    super.connectedCallback();
    severityChanges.addEventListener('change', this.onSeverityRegistered);
    if (this.inheritSeverity) this.severityContext.start();
    this.addEventListener('pointerenter', this.onEnter);
    this.addEventListener('pointerleave', this.onLeave);
    this.addEventListener('focusin', this.onFocusIn);
    this.addEventListener('focusout', this.onFocusOut);
    if (this.persistent && this.id) {
      try {
        if (localStorage.getItem(`war-alert:dismissed:${this.id}`)) this.open = false;
      } catch {
        /* storage may be unavailable */
      }
    }
    this.requestUpdate();
  }

  override disconnectedCallback(): void {
    severityChanges.removeEventListener('change', this.onSeverityRegistered);
    this.severityContext.stop();
    this.removeEventListener('pointerenter', this.onEnter);
    this.removeEventListener('pointerleave', this.onLeave);
    this.removeEventListener('focusin', this.onFocusIn);
    this.removeEventListener('focusout', this.onFocusOut);
    clearTimeout(this.#timer);
    clearTimeout(this.#exitTimer);
    this.#timer = undefined;
    this.#armed = false;
    if (this.#queueName) {
      queues.get(this.#queueName)?.delete(this);
      WarAlert.refreshQueue(this.#queueName);
      this.#queueName = '';
    }
    this.clearIconListeners();
    this.externalIndicator?.remove();
    this.externalIndicator = undefined;
    super.disconnectedCallback();
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('inheritSeverity')) {
      if (this.inheritSeverity) this.severityContext.start();
      else this.severityContext.stop();
    }
  }

  protected override updated(changed: PropertyValues<this>): void {
    this.syncIndicator();
    this.syncIconListeners();
    historyLimit = Math.max(0, this.historySize);
    if (changed.has('queue') || changed.has('queuePriority') || changed.has('open'))
      this.syncQueue();
    if (changed.has('open') && this.#ready) {
      if (this.open) {
        this.setLifecycle('entering');
        this.emit('enter-start', {});
        const done = () => {
          this.setLifecycle('open');
          this.emit('enter-end', {});
        };
        if (this.transitionDuration > 0)
          this.#exitTimer = setTimeout(done, this.transitionDuration);
        else done();
      } else {
        clearTimeout(this.#exitTimer);
        this.setLifecycle('closed');
        this.emit('exit-end', {});
        this.emit('close', { severity: this.effectiveSeverity });
        if (!dismissedHistory.includes(this)) dismissedHistory.push(this);
        while (dismissedHistory.length > historyLimit) dismissedHistory.shift();
        if (this.persistent && this.id) {
          try {
            localStorage.setItem(`war-alert:dismissed:${this.id}`, '1');
          } catch {
            /* storage may be unavailable */
          }
        }
      }
    }
    const running = this.open && !this.waiting;
    if (running && (!this.#armed || changed.has('duration') || changed.has('autoClose') || changed.has('durationBySeverity')))
      this.armTimer();
    else if (!running && this.#armed) {
      clearTimeout(this.#timer);
      this.#timer = undefined;
      this.#armed = false;
    }
    if (!this.#ready) {
      this.#ready = true;
      this.lifecycle = this.open ? 'open' : 'closed';
    }
  }

  /** Dismisses the message and its indicator. Returns false when closed or canceled. */
  dismiss(): boolean {
    if (
      !this.open ||
      !this.emit(
        'dismiss',
        { severity: this.effectiveSeverity },
        { cancelable: true },
      )
    )
      return false;
    this.emit('exit-start', {});
    if (this.transitionDuration > 0) {
      this.setLifecycle('exiting');
      this.#exitTimer = setTimeout(() => {
        this.open = false;
      }, this.transitionDuration);
    } else this.open = false;
    return true;
  }

  private readonly onDismiss = (): void => {
    this.dismiss();
  };
  private readonly onSeverityRegistered = (event: Event): void => {
    if ((event as CustomEvent<string>).detail === this.requestedSeverity)
      this.requestUpdate();
  };

  private readonly onIconError = (event: Event): void => {
    this.failedImages.add(event.currentTarget as HTMLImageElement);
    this.requestUpdate();
  };

  private readonly onIconLoad = (event: Event): void => {
    if (this.failedImages.delete(event.currentTarget as HTMLImageElement))
      this.requestUpdate();
  };

  private clearIconListeners(): void {
    for (const image of this.iconImages) {
      image.removeEventListener('error', this.onIconError);
      image.removeEventListener('load', this.onIconLoad);
    }
    this.iconImages.clear();
  }

  private syncIconListeners(): void {
    const assigned =
      this.renderRoot
        .querySelector<HTMLSlotElement>('slot[name="icon"]')
        ?.assignedElements() ?? [];
    const images = assigned.filter(
      (element): element is HTMLImageElement =>
        element instanceof HTMLImageElement,
    );
    if (
      images.length === this.iconImages.size &&
      images.every((image) => this.iconImages.has(image))
    )
      return;
    this.clearIconListeners();
    for (const image of images) {
      image.addEventListener('error', this.onIconError);
      image.addEventListener('load', this.onIconLoad);
      this.iconImages.add(image);
      if (
        image.complete &&
        (image.currentSrc || image.getAttribute('src')) &&
        !image.naturalWidth
      ) {
        this.failedImages.add(image);
      }
    }
    this.requestUpdate();
  }

  private readonly onIconSlot = (): void => {
    this.requestUpdate();
  };

  private get target(): Element | null {
    const target = this.indicatorTarget;
    let found: Element | null | undefined;
    if (typeof target === 'string' && target.trim()) {
      try {
        const root = this.getRootNode();
        found =
          root instanceof Document || root instanceof ShadowRoot
            ? root.querySelector(target)
            : null;
        found ??= this.ownerDocument.querySelector(target);
      } catch {
        return null;
      }
    } else if (target instanceof Element) {
      found = target;
    }
    return found && found !== this && !this.contains(found) ? found : null;
  }

  private syncIndicator(): void {
    const target =
      this.isConnected && this.open && this.statusIndicator
        ? this.target
        : null;
    if (!target) {
      this.externalIndicator?.remove();
      this.externalIndicator = undefined;
      return;
    }
    if (!this.externalIndicator) {
      const dot = target.ownerDocument.createElement('span');
      dot.dataset.warAlertIndicator = '';
      dot.style.cssText =
        'display:inline-block;box-sizing:border-box;inline-size:.75rem;block-size:.75rem;border:1px solid currentColor;border-radius:50%;background:currentColor';
      this.externalIndicator = dot;
    }
    const dot = this.externalIndicator;
    const label =
      typeof this.indicatorLabel === 'string' ? this.indicatorLabel.trim() : '';
    dot.dataset.severity = this.effectiveSeverity;
    dot.style.color = `var(--war-color-${severityFor(this.effectiveSeverity).tone})`;
    dot.style.filter = this.monochrome ? 'grayscale(1)' : '';
    if (label) {
      dot.setAttribute('role', 'img');
      dot.setAttribute('aria-label', label);
      dot.removeAttribute('aria-hidden');
    } else {
      dot.removeAttribute('role');
      dot.removeAttribute('aria-label');
      dot.setAttribute('aria-hidden', 'true');
    }
    if (dot.parentNode !== target) target.append(dot);
  }

  private renderIcon(defaultIcon: string) {
    const custom = typeof this.icon === 'string' ? this.icon.trim() : '';
    const name = custom || defaultIcon;
    const path = ALERT_ICONS.get(name);
    const label =
      this.showIcon && typeof this.iconLabel === 'string'
        ? this.iconLabel.trim()
        : '';
    const assigned =
      this.renderRoot
        .querySelector<HTMLSlotElement>('slot[name="icon"]')
        ?.assignedElements() ?? [];
    const failed =
      assigned.length > 0 &&
      assigned.every(
        (element) =>
          element instanceof HTMLImageElement && this.failedImages.has(element),
      );
    const graphic = path
      ? html`<svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.75"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d=${path}></path>
        </svg>`
      : name;
    return html`<span
      part="icon"
      ?data-hidden=${!this.showIcon}
      role=${ifDefined(label ? 'img' : undefined)}
      aria-label=${ifDefined(label || undefined)}
      aria-hidden=${ifDefined(label ? undefined : 'true')}
    >
      <slot name="icon" ?hidden=${failed} @slotchange=${this.onIconSlot}
        >${graphic}</slot
      >
      ${failed ? graphic : nothing}
    </span>`;
  }

  private severityLabel(
    name: string,
    definition: Readonly<WarAlertSeverity>,
  ): string {
    return Object.hasOwn(severityMessages, name)
      ? this.localize.message(severityMessages[name as WarAlertBuiltinSeverity])
      : (definition.label ?? name);
  }

  private moreLabel(): string {
    return this.showMoreLabel || this.localize.message('alertShowMore');
  }

  private lessLabel(): string {
    return this.showLessLabel || this.localize.message('alertShowLess');
  }

  private clamped(): boolean {
    return this.maxLines > 0 && !(this.expandable && this.expanded);
  }

  private renderMessages() {
    const list = Array.isArray(this.messages) ? this.messages : [];
    return list.length
      ? html`<ul part="messages">
          ${list.map((text) => html`<li>${text}</li>`)}
        </ul>`
      : nothing;
  }

  private renderSecondary() {
    const hidden = this.priority !== 'all' && !this.detailsOpen;
    return html`<span
        part="secondary"
        data-priority=${this.priority}
        ?data-collapsed=${hidden}
        ><slot name="secondary"></slot></span
      >${this.priority !== 'all'
        ? html`<button
            type="button"
            part="details"
            aria-expanded=${String(this.detailsOpen)}
            @click=${() => {
              this.detailsOpen = !this.detailsOpen;
            }}
          >
            ${this.detailsOpen ? this.lessLabel() : this.moreLabel()}
          </button>`
        : nothing}`;
  }

  override render() {
    const visible = this.open && !this.collapsed && !this.waiting;
    const name = this.effectiveSeverity;
    const definition = severityFor(name);
    const { tone } = definition;
    const appearance = enumOr(
      this.appearance,
      WAR_APPEARANCES,
      enumOr(this.variant, WAR_APPEARANCES, 'soft'),
    );
    const density = this.compact
      ? 'compact'
      : enumOr(this.density, DENSITIES, 'comfortable');
    const politeness = enumOr(
      this.politeness,
      ALERT_POLITENESS,
      definition.politeness,
    );
    const surface = enumOr(
      this.surface,
      SURFACES,
      this.gradient ? 'gradient' : 'flat',
    );
    const indicatorLabel =
      typeof this.indicatorLabel === 'string' ? this.indicatorLabel.trim() : '';
    const color = `var(--war-color-${tone})`;
    return html`
      <div
        ?data-inactive=${!visible}
        part="base"
        data-severity=${name}
        data-state=${this.lifecycle}
        data-appearance=${appearance}
        data-density=${density}
        data-elevation=${Math.round(clamp(this.elevation, 0, 2))}
        data-shadow=${String(this.shadow)}
        ?data-monochrome=${this.monochrome}
        ?data-inverse=${this.inverse}
        data-surface=${surface}
        style=${styleMap({
          '--alert-tone': color,
          '--alert-on-tone': `var(--war-color-on-${tone})`,
          '--alert-soft': `var(--war-color-${tone}-container)`,
          '--alert-on-soft': `var(--war-color-on-${tone}-container)`,
        })}
      >
        ${visible && this.accent ? html`<span part="accent" aria-hidden="true" data-position=${enumOr(this.accentPosition, POSITIONS, 'start')}></span>` : nothing}
        <div
          part="message"
          role=${ifDefined(politeness === 'assertive' ? 'alert' : politeness === 'polite' ? 'status' : undefined)}
          aria-live=${politeness}
          aria-atomic="true"
        >
          ${
            visible
              ? html`${this.renderIcon(definition.icon)}
                  <div
                    part="content"
                    data-media-position=${this.media ? this.mediaPosition : nothing}
                    ?data-single-line=${this.singleLine}
                    ?data-code=${this.code}
                    aria-busy=${this.loading ? 'true' : nothing}
                  >
                    ${this.media
                      ? html`<img part="media" src=${this.media} alt=${this.mediaAlt} />`
                      : nothing}
                    <div part="text">
                      <span class="sr-only"
                        >${this.severityLabel(name, definition)}. </span
                      >${this.loading
                        ? html`<span part="skeleton" aria-hidden="true"
                            ><i></i><i></i></span
                          >`
                        : html`${this.heading
                            ? html`<strong part="title">${this.heading}</strong>`
                            : nothing}${this.description
                            ? html`<span part="description">${this.description}</span>`
                            : nothing}<span
                            part="body"
                            data-clamped=${this.clamped() ? 'true' : nothing}
                            style=${this.clamped() ? `--alert-lines:${this.maxLines}` : nothing}
                            ><slot></slot>${this.renderMessages()}</span
                          >${this.expandable && this.maxLines > 0
                            ? html`<button
                                type="button"
                                part="expand"
                                aria-expanded=${String(this.expanded)}
                                @click=${() => {
                                  this.expanded = !this.expanded;
                                }}
                              >
                                ${this.expanded ? this.lessLabel() : this.moreLabel()}
                              </button>`
                            : nothing}${this.renderSecondary()}${this.timestamp || this.meta
                            ? html`<span part="meta"
                                >${this.timestamp
                                  ? html`<time datetime=${this.timestamp}
                                      >${this.timestamp}</time
                                    >`
                                  : nothing}${this.timestamp && this.meta ? ' · ' : ''}${this.meta}</span
                              >`
                            : nothing}`}
                    </div>
                  </div>`
              : nothing
          }
        </div>
        ${visible ? html`<span part="actions"><slot name="actions"></slot></span>` : nothing}
        ${
          visible && (this.dismissible || this.closable) && this.closeButton
            ? html`<button
                part="close"
                type="button"
                @click=${this.onDismiss}
                aria-label=${this.localize.message('alertDismiss')}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.75"
                  stroke-linecap="round"
                  aria-hidden="true"
                >
                  <path d="m6 6 12 12M18 6 6 18"></path>
                </svg>
              </button>`
            : nothing
        }
      </div>
      ${visible && this.showProgress && this.autoClose && this.effectiveDuration() > 0
        ? html`<span
            part="progress"
            data-type=${this.progressType}
            ?data-paused=${this.paused}
            style=${`--alert-duration:${this.effectiveDuration()}ms`}
            role="presentation"
          ></span>`
        : nothing}
      ${
        this.open && this.statusIndicator && !this.target
          ? html` <span
              part="indicator"
              data-severity=${name}
              ?data-monochrome=${this.monochrome}
              style=${styleMap({ '--alert-tone': color })}
              role=${ifDefined(indicatorLabel ? 'img' : undefined)}
              aria-label=${ifDefined(indicatorLabel || undefined)}
              aria-hidden=${ifDefined(indicatorLabel ? undefined : 'true')}
            ></span>`
          : nothing
      }
    `;
  }
}

defineWarElement('alert', WarAlert);

declare global {
  interface HTMLElementTagNameMap {
    'war-alert': WarAlert;
  }
}

export type {
  WarAlertBuiltinSeverity,
  WarAlertPoliteness,
  WarAlertSeverity,
} from './severity.js';
