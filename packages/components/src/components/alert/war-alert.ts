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
import {
  formValues,
  orderedActions,
  renderActionList,
  splitOverflow,
  type ActionView,
  type WarAlertAction,
  type WarAlertFormControl,
} from './actions.js';
import { alertFeatureStyles, alertStyles } from './alert-styles.js';
import {
  formatAlertDate,
  formatAlertNumber,
  pluralMessage,
  type WarAlertPluralForms,
} from './format.js';
import { PlacementController } from './placement.js';
import {
  RulesController,
  type WarAlertSelection,
  type WarAlertStore,
} from './rules.js';
import {
  releaseOpenSlot,
  reportMissing,
  requestOpenSlot,
} from './scheduler.js';
import {
  inspectAlertTokens,
  setTokens,
  severityTokenPackage,
  type WarAlertTheme,
} from './tokens.js';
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
import { en as alertEnglish } from '@warlockcode/warui-core/i18n/messages/alert';
import { registerMessages } from '../../base/messages.js';

registerMessages('alert', 'en', alertEnglish);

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
 * @fires war-action - Cancelable. An action ran; detail has `actionId`.
 * @fires war-undo - The undo action ran.
 * @fires war-form-submit - The embedded form was submitted; detail has `values`.
 * @fires war-open-change - `open` changed, controlled or not.
 * @fires war-escalate - The severity escalated.
 * @fires war-replace - Content was replaced in place.
 * @fires war-resize - The observed size changed.
 * @fires war-content-error - Slotted content failed.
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
    primaryAction: { attribute: false },
    secondaryActions: { attribute: false },
    undoAction: { attribute: false },
    actionOrder: { type: String, attribute: 'action-order' },
    formControls: { attribute: false },
    actionLoading: { attribute: false },
    actionDisabled: { attribute: false },
    confirmDestructive: { type: Boolean, attribute: 'confirm-destructive' },
    maxVisibleActions: { type: Number, attribute: 'max-visible-actions' },
    busy: { type: Boolean, reflect: true },
    actionsDisabled: { type: Boolean, attribute: 'actions-disabled' },
    updateOnAction: { type: Boolean, attribute: 'update-on-action' },
    actionCallback: { attribute: false },
    undoCallback: { attribute: false },
    placement: { type: String },
    placementBreakpoints: { attribute: false },
    position: { type: String },
    bannerTarget: { type: String, attribute: 'banner-target' },
    sticky: { type: Boolean },
    fixed: { type: Boolean },
    offset: { type: Number },
    stack: { type: String },
    stackGap: { type: Number, attribute: 'stack-gap' },
    stackOffset: { type: Number, attribute: 'stack-offset' },
    avoidCollisions: { type: String, attribute: 'avoid-collisions' },
    collisionPadding: { type: Number, attribute: 'collision-padding' },
    portal: { type: Boolean },
    portalHost: { type: String, attribute: 'portal-host' },
    maxWidth: { type: String, attribute: 'max-width' },
    measure: { type: Number },
    align: { type: String, reflect: true },
    contentAlign: { type: String, attribute: 'content-align', reflect: true },
    safeArea: { type: Boolean, attribute: 'safe-area' },
    safeAreaPadding: { type: Number, attribute: 'safe-area-padding' },
    anchor: { type: String },
    side: { type: String },
    when: { converter: defaultTrue },
    visible: { converter: defaultTrue },
    suppressible: { type: Boolean },
    suppressionKey: { type: String, attribute: 'suppression-key' },
    visibleFrom: { type: String, attribute: 'visible-from' },
    visibleUntil: { type: String, attribute: 'visible-until' },
    now: { attribute: false },
    maxShows: { type: Number, attribute: 'max-shows' },
    frequency: { type: Number },
    escalateAfter: { type: Number, attribute: 'escalate-after' },
    escalatedSeverity: { type: String, attribute: 'escalated-severity' },
    store: { attribute: false },
    select: { attribute: false },
    group: { type: String },
    groupPolicy: { type: String, attribute: 'group-policy' },
    deferUntil: { type: String, attribute: 'defer-until' },
    deferCondition: { attribute: false },
    morph: { type: Boolean },
    syncAcrossTabs: { type: Boolean, attribute: 'sync-across-tabs' },
    broadcastKey: { type: String, attribute: 'broadcast-key' },
    featureFlag: { type: String, attribute: 'feature-flag' },
    experimentVariant: { type: String, attribute: 'experiment-variant' },
    flagProvider: { attribute: false },
    flagFallback: { type: Boolean, attribute: 'flag-fallback' },
    closeOnEscape: { type: Boolean, attribute: 'close-on-escape' },
    autoFocus: { type: Boolean, attribute: 'auto-focus' },
    restoreFocus: { converter: defaultTrue, attribute: 'restore-focus' },
    initialFocus: { type: String, attribute: 'initial-focus' },
    statusText: { type: String, attribute: 'status-text' },
    respectReducedMotion: {
      converter: defaultTrue,
      attribute: 'respect-reduced-motion',
      reflect: true,
    },
    minTouchTarget: { type: Number, attribute: 'min-touch-target' },
    testId: { type: String, attribute: 'test-id' },
    stripTestIds: { type: Boolean, attribute: 'strip-test-ids' },
    colorScheme: { type: String, attribute: 'color-scheme', reflect: true },
    highContrast: { type: Boolean, attribute: 'high-contrast', reflect: true },
    severityTokens: { attribute: false },
    theme: { attribute: false },
    tokenMap: { attribute: false },
    formatTimestamp: { type: Boolean, attribute: 'format-timestamp' },
    timeZone: { type: String, attribute: 'time-zone' },
    calendar: { type: String },
    count: { type: Number },
    countMessages: { attribute: false },
    directionalIcon: { type: Boolean, attribute: 'directional-icon' },
    defaultOpen: { converter: defaultTrue, attribute: 'default-open' },
    ssrOpen: { type: Boolean, attribute: 'ssr-open' },
    validationFor: { type: String, attribute: 'validation-for' },
    lazyContent: { type: Boolean, attribute: 'lazy-content' },
    releaseContent: { type: Boolean, attribute: 'release-content' },
    observeSize: { type: Boolean, attribute: 'observe-size' },
    fallback: { type: String },
    contentErrorCallback: { attribute: false },
    virtualizeMessages: { type: Boolean, attribute: 'virtualize-messages' },
    overscan: { type: Number },
    onMetrics: { attribute: false },
    maxConcurrentOpen: { type: Number, attribute: 'max-concurrent-open' },
    testMode: { type: Boolean, attribute: 'test-mode', reflect: true },
    confirming: { state: true },
    overflowOpen: { state: true },
    failed: { state: true },
    firstMessage: { state: true },
    composing: { state: true },
    validationText: { state: true },
    rateLimited: { state: true },
    expiredActions: { state: true },
    waiting: { state: true },
    paused: { state: true },
    lifecycle: { state: true },
  };

  static override styles = [WarElement.styles, alertStyles, alertFeatureStyles];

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
  declare primaryAction: WarAlertAction | undefined;
  declare secondaryActions: WarAlertAction[] | undefined;
  declare undoAction: WarAlertAction | undefined;
  declare actionOrder: 'auto' | 'primary-first' | 'primary-last';
  declare formControls: WarAlertFormControl[] | undefined;
  declare actionLoading: string[] | undefined;
  declare actionDisabled: string[] | undefined;
  declare confirmDestructive: boolean;
  declare maxVisibleActions: number;
  declare busy: boolean;
  declare actionsDisabled: boolean;
  declare updateOnAction: boolean;
  declare actionCallback: ((actionId: string) => unknown) | undefined;
  declare undoCallback: ((actionId: string) => void) | undefined;
  declare placement: 'inline' | 'banner' | 'toast' | 'contextual';
  declare placementBreakpoints:
    { [minWidth: number]: 'inline' | 'banner' | 'toast' } | undefined;
  declare position:
    'top-start' | 'top' | 'top-end' | 'bottom-start' | 'bottom' | 'bottom-end';
  declare bannerTarget: string | Element | undefined;
  declare sticky: boolean;
  declare fixed: boolean;
  declare offset: number;
  declare stack: string;
  declare stackGap: number;
  declare stackOffset: number;
  declare avoidCollisions: string;
  declare collisionPadding: number;
  declare portal: boolean;
  declare portalHost: string | Element | undefined;
  declare maxWidth: string;
  declare measure: number;
  declare align: 'start' | 'center' | 'end';
  declare contentAlign: 'start' | 'center' | 'end' | undefined;
  declare safeArea: boolean;
  declare safeAreaPadding: number;
  declare anchor: string | Element | undefined;
  declare side: 'top' | 'bottom' | 'start' | 'end';
  declare when: boolean | undefined;
  declare visible: boolean | undefined;
  declare suppressible: boolean;
  declare suppressionKey: string;
  declare visibleFrom: string;
  declare visibleUntil: string;
  declare now: (() => number) | undefined;
  declare maxShows: number;
  declare frequency: number;
  declare escalateAfter: number;
  declare escalatedSeverity: string;
  declare store: WarAlertStore | undefined;
  declare select: ((state: unknown) => WarAlertSelection) | undefined;
  declare group: string;
  declare groupPolicy: 'all' | 'first' | 'highest-severity';
  declare deferUntil: 'none' | 'idle' | 'interaction' | 'custom';
  declare deferCondition: (() => boolean) | undefined;
  declare morph: boolean;
  declare syncAcrossTabs: boolean;
  declare broadcastKey: string;
  declare featureFlag: string;
  declare experimentVariant: string;
  declare flagProvider:
    | ((flag: string) => boolean | string | Promise<boolean | string>)
    | undefined;
  declare flagFallback: boolean;
  declare closeOnEscape: boolean;
  declare autoFocus: boolean;
  declare restoreFocus: boolean;
  declare initialFocus: string;
  declare statusText: string;
  declare respectReducedMotion: boolean;
  declare minTouchTarget: number;
  declare testId: string;
  declare stripTestIds: boolean;
  declare colorScheme: 'light' | 'dark' | 'system' | undefined;
  declare highContrast: boolean;
  declare severityTokens:
    { [severity: string]: { [token: string]: string } } | undefined;
  declare theme: { [token: string]: string } | undefined;
  declare tokenMap: { [componentToken: string]: string } | undefined;
  declare formatTimestamp: boolean;
  declare timeZone: string;
  declare calendar: string;
  declare count: number | undefined;
  declare countMessages: WarAlertPluralForms | undefined;
  declare directionalIcon: boolean;
  declare defaultOpen: boolean | undefined;
  declare ssrOpen: boolean;
  declare validationFor: string;
  declare lazyContent: boolean;
  declare releaseContent: boolean;
  declare observeSize: boolean;
  declare fallback: string;
  declare contentErrorCallback: ((error: unknown) => void) | undefined;
  declare virtualizeMessages: boolean;
  declare overscan: number;
  declare onMetrics:
    ((metric: { name: string; duration: number }) => void) | undefined;
  declare maxConcurrentOpen: number;
  declare testMode: boolean;
  declare private confirming: WarAlertAction | undefined;
  declare private overflowOpen: boolean;
  declare private failed: boolean;
  declare private firstMessage: number;
  declare private composing: boolean;
  declare private validationText: string;
  declare private rateLimited: boolean;
  declare private expiredActions: string[];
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
  private readonly rules = new RulesController(this);
  private readonly placer = new PlacementController(this);
  private appliedTokens: string[] = [];
  private readonly expiry = new Map<string, ReturnType<typeof setTimeout>>();
  private returnFocus: HTMLElement | null = null;
  private sizeObserver?: ResizeObserver;
  private sizeFrame = 0;
  private validated?: Element;
  private pendingClose = false;
  private wasVisible = false;
  private realized = false;
  private announceCount = 0;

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
    this.actionOrder = 'auto';
    this.confirmDestructive = false;
    this.maxVisibleActions = 0;
    this.busy = false;
    this.actionsDisabled = false;
    this.updateOnAction = false;
    this.placement = 'inline';
    this.position = 'top-end';
    this.sticky = false;
    this.fixed = false;
    this.offset = 0;
    this.stack = '';
    this.stackGap = 8;
    this.stackOffset = 56;
    this.avoidCollisions = '';
    this.collisionPadding = 8;
    this.portal = false;
    this.maxWidth = '';
    this.measure = 0;
    this.align = 'start';
    this.safeArea = false;
    this.safeAreaPadding = 0;
    this.side = 'bottom';
    this.suppressible = false;
    this.suppressionKey = '';
    this.visibleFrom = '';
    this.visibleUntil = '';
    this.maxShows = 0;
    this.frequency = 0;
    this.escalateAfter = 0;
    this.escalatedSeverity = '';
    this.group = '';
    this.groupPolicy = 'all';
    this.deferUntil = 'none';
    this.morph = false;
    this.syncAcrossTabs = false;
    this.broadcastKey = '';
    this.featureFlag = '';
    this.experimentVariant = '';
    this.flagFallback = false;
    this.closeOnEscape = false;
    this.autoFocus = false;
    this.restoreFocus = true;
    this.initialFocus = '';
    this.statusText = '';
    this.respectReducedMotion = true;
    this.minTouchTarget = 0;
    this.testId = '';
    this.stripTestIds = false;
    this.highContrast = false;
    this.formatTimestamp = false;
    this.timeZone = '';
    this.calendar = '';
    this.directionalIcon = false;
    this.ssrOpen = false;
    this.validationFor = '';
    this.lazyContent = false;
    this.releaseContent = false;
    this.observeSize = false;
    this.fallback = '';
    this.virtualizeMessages = false;
    this.overscan = 4;
    this.maxConcurrentOpen = 0;
    this.testMode = false;
    this.overflowOpen = false;
    this.failed = false;
    this.firstMessage = 0;
    this.composing = false;
    this.validationText = '';
    this.rateLimited = false;
    this.expiredActions = [];
  }

  // ---- features -------------------------------------------------------------------

  /** Times this alert was displayed (stored per suppression key or id). */
  get showCount(): number {
    return this.rules.showCount;
  }
  resetShowCount(): void {
    this.rules.resetShowCount();
  }
  /** Remembers that the user does not want to see this alert again. */
  suppress(): void {
    this.rules.suppress(true);
  }
  clearSuppression(): void {
    this.rules.suppress(false);
  }
  isSuppressed(): boolean {
    return this.rules.isSuppressed();
  }
  /** Ends a deferral and shows immediately. */
  showNow(): void {
    this.rules.showNow();
  }
  cancelEscalation(): void {
    this.rules.cancelEscalation();
  }
  /** Updates this alert in place, keeping its position and stack slot. */
  replace(content: {
    severity?: string;
    heading?: string;
    description?: string;
    message?: string;
  }): void {
    const { message, ...rest } = content;
    Object.assign(this, rest);
    if (message !== undefined) this.textContent = message;
    this.open = true;
    if (this.morph && typeof this.animate === 'function')
      this.animate([{ opacity: 0.3 }, { opacity: 1 }], 200);
    this.emit('replace', content);
  }
  /** @internal Used by the visibility rules. */
  emitRule(name: 'escalate', detail: { severity: string }): void {
    this.emit(name, detail);
  }

  /** Forces screen readers to announce the current content again. */
  reannounce(): void {
    const live = this.renderRoot.querySelector('[data-announce]');
    if (!live) return;
    live.setAttribute('aria-live', 'polite');
    this.announceCount += 1;
    const text = [
      this.statusText,
      this.heading,
      this.description,
      this.textContent,
    ]
      .map((value) => value?.trim())
      .filter(Boolean)
      .join('. ');
    live.textContent = '';
    queueMicrotask(() => {
      live.textContent = this.announceCount % 2 ? text : `${text}\u00a0`;
    });
  }

  /** Serializable description of what assistive technology gets. */
  getAccessibilitySnapshot(): {
    role: string;
    name: string;
    description: string;
    politeness: string;
    focusable: string[];
  } {
    const message = this.renderRoot.querySelector('[part="message"]');
    return {
      role: message?.getAttribute('role') ?? '',
      name: this.getAttribute('aria-label') ?? this.heading,
      description: this.description,
      politeness: message?.getAttribute('aria-live') ?? '',
      focusable: this.focusables().map(
        (element) =>
          element.getAttribute('aria-label') ??
          element.getAttribute('data-id') ??
          element.textContent?.trim() ??
          element.localName,
      ),
    };
  }

  private focusables(): HTMLElement[] {
    return [
      ...this.renderRoot.querySelectorAll<HTMLElement>(
        'button:not(:disabled), a[href], input:not(:disabled)',
      ),
      ...this.querySelectorAll<HTMLElement>(
        'button:not(:disabled), a[href], input:not(:disabled)',
      ),
    ];
  }

  /** Applies a whole token package in one call. */
  applyBrandTokens(theme: { [token: string]: string }): void {
    this.theme = theme;
  }
  /** Public tokens with their description and computed value. */
  inspectTokens(): { name: string; description: string; value: string }[] {
    return inspectAlertTokens(this);
  }

  formatNumber(value: number, options?: Intl.NumberFormatOptions): string {
    return formatAlertNumber(value, this.locale, options);
  }
  formatDate(value: string): string {
    return formatAlertDate(value, this.locale, this.timeZone, this.calendar);
  }

  private get locale(): string {
    return (
      this.closest('[lang]')?.getAttribute('lang') ??
      this.ownerDocument.documentElement.lang
    );
  }

  private syncTokens(): void {
    const severity = this.effectiveSeverity;
    const mapped: WarAlertTheme = {};
    for (const [name, semantic] of Object.entries(this.tokenMap ?? {}))
      mapped[name] = semantic.startsWith('--') ? `var(${semantic})` : semantic;
    const own = this.severityTokens?.[severity];
    const next: WarAlertTheme = {
      ...mapped,
      ...this.theme,
      ...severityTokenPackage(severity, own),
    };
    for (const [key, value] of Object.entries(own ?? {}))
      next[`--war-alert-${key}`] = value;
    if (this.minTouchTarget > 0)
      next['touch-target'] = `${this.minTouchTarget}px`;
    if (!Object.keys(next).length && !this.appliedTokens.length) return;
    this.appliedTokens = setTokens(this, next, this.appliedTokens);
  }

  private actionState(action: WarAlertAction): boolean {
    return (
      this.busy ||
      this.actionsDisabled ||
      Boolean(action.disabled) ||
      Boolean(this.actionDisabled?.includes(action.id)) ||
      this.expiredActions.includes(action.id) ||
      this.actionLoadingState(action)
    );
  }
  private actionLoadingState(action: WarAlertAction): boolean {
    return Boolean(action.loading || this.actionLoading?.includes(action.id));
  }

  private get actionView(): ActionView {
    return {
      disabled: (action) => this.actionState(action),
      loading: (action) => this.actionLoadingState(action),
      testId: (suffix) => this.partTestId(suffix),
      run: (action, event) => {
        if (this.actionState(action)) {
          event.preventDefault();
          return;
        }
        if (action.destructive && this.confirmDestructive) {
          event.preventDefault();
          this.confirming = action;
          void this.updateComplete.then(() =>
            this.renderRoot
              .querySelector<HTMLElement>('[part="confirm"] button')
              ?.focus(),
          );
          return;
        }
        this.runAction(action);
      },
    };
  }

  private runAction(action: WarAlertAction): void {
    this.confirming = undefined;
    this.overflowOpen = false;
    const detail = { actionId: action.id };
    const proceed = this.emit('action', detail, { cancelable: true });
    this.actionCallback?.(action.id);
    if (action.undo) {
      this.emit('undo', detail);
      this.undoCallback?.(action.id);
    }
    if (proceed && this.updateOnAction && action.result) {
      const { severity, heading, description } = action.result;
      if (severity) this.severity = severity;
      if (heading !== undefined) this.heading = heading;
      if (description !== undefined) this.description = description;
    }
  }

  private syncExpiry(): void {
    for (const action of [
      this.undoAction,
      this.primaryAction,
      ...(this.secondaryActions ?? []),
    ]) {
      if (!action?.expiresIn || this.expiry.has(action.id)) continue;
      this.expiry.set(
        action.id,
        setTimeout(() => {
          this.expiredActions = [...this.expiredActions, action.id];
        }, action.expiresIn),
      );
    }
  }

  private partTestId(suffix: string): string | undefined {
    return this.testId && !this.stripTestIds
      ? `${this.testId}-${suffix}`
      : undefined;
  }

  private renderActions() {
    const all = orderedActions(this, this.locale);
    if (!all.length && !this.formControls?.length) return nothing;
    const [shown, hidden] = splitOverflow(all, this.maxVisibleActions);
    const view = this.actionView;
    return html`${
      all.length
        ? html`<div part="action-list">
            ${renderActionList(shown, view)}${
              hidden.length
                ? html`<button
                      type="button"
                      part="more"
                      aria-expanded=${String(this.overflowOpen)}
                      @click=${() => {
                        this.overflowOpen = !this.overflowOpen;
                      }}
                    >
                      ${this.localize.message('alertActions')}</button
                    >${
                      this.overflowOpen
                        ? html`<span part="overflow"
                            >${renderActionList(hidden, view)}</span
                          >`
                        : nothing
                    }`
                : nothing
            }
          </div>`
        : nothing
    }${
      this.confirming
        ? html`<div
            part="confirm"
            role="group"
            aria-label=${this.confirming.label}
          >
            <span>${this.confirming.label}?</span>
            <button
              type="button"
              part="action"
              data-kind="destructive"
              data-id="confirm"
              @click=${() => this.runAction(this.confirming!)}
            >
              ${this.localize.message('alertConfirm')}
            </button>
            <button
              type="button"
              part="action"
              data-id="cancel"
              @click=${() => {
                this.confirming = undefined;
              }}
            >
              ${this.localize.message('alertCancel')}
            </button>
          </div>`
        : nothing
    }${
      this.formControls?.length
        ? html`<form
            part="form"
            @submit=${(event: Event) => {
              event.preventDefault();
              this.emit('form-submit', {
                values: formValues(event.currentTarget as HTMLFormElement),
              });
            }}
          >
            ${this.formControls.map(
              (control) =>
                html`<label
                  >${control.label}
                  <input
                    name=${control.name}
                    type=${control.type ?? 'text'}
                    value=${control.value ?? ''}
                    ?required=${control.required}
                    ?disabled=${this.busy || this.actionsDisabled}
                /></label>`,
            )}
            <button type="submit" part="submit" ?disabled=${this.busy}>
              ${this.localize.message('alertSubmit')}
            </button>
          </form>`
        : nothing
    }`;
  }

  private readonly onKeyDown = (event: KeyboardEvent): void => {
    if (event.isComposing || this.composing) return;
    if (event.key === 'Escape') {
      if (this.confirming) this.confirming = undefined;
      else if (this.overflowOpen) this.overflowOpen = false;
      else if (this.closeOnEscape) this.dismiss();
      else return;
      event.stopPropagation();
      return;
    }
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const origin = event.composedPath()[0];
    if (origin instanceof HTMLInputElement) return;
    const action = orderedActions(this, this.locale).find(
      (item) => item.shortcut?.toLowerCase() === event.key.toLowerCase(),
    );
    if (!action || this.actionState(action)) return;
    event.preventDefault();
    this.actionView.run(action, event);
  };

  private readonly onCompositionStart = (): void => {
    this.composing = true;
  };
  private readonly onCompositionEnd = (): void => {
    this.composing = false;
    if (this.pendingClose) {
      this.pendingClose = false;
      this.dismiss();
    }
  };

  private focusOnOpen(): void {
    const active = this.ownerDocument.activeElement;
    this.returnFocus = active instanceof HTMLElement ? active : null;
    if (!this.autoFocus) return;
    void this.updateComplete.then(() => {
      const list = this.focusables();
      const wanted = list.find(
        (element) => element.dataset.id === this.initialFocus,
      );
      const target = wanted ?? list[0];
      if (target) target.focus();
      else {
        this.tabIndex = -1;
        this.focus();
      }
    });
  }

  private focusOnClose(): void {
    const inside =
      Boolean(this.shadowRoot?.activeElement) ||
      this.contains(this.ownerDocument.activeElement);
    if (!this.restoreFocus || !inside) return;
    const target = this.returnFocus?.isConnected
      ? this.returnFocus
      : this.ownerDocument.body;
    target.focus();
  }

  private readonly onValidity = (event: Event): void => {
    const control = event.currentTarget as Element;
    const invalid = [
      control,
      ...control.querySelectorAll('input, select, textarea'),
    ].find(
      (element) =>
        'validity' in element && !(element as HTMLInputElement).validity.valid,
    ) as HTMLInputElement | undefined;
    this.validationText = invalid?.validationMessage ?? '';
  };

  private syncValidation(): void {
    const next = this.validationFor
      ? ((this.getRootNode() as Document).getElementById?.(
          this.validationFor,
        ) ?? undefined)
      : undefined;
    if (next === this.validated) return;
    for (const name of ['input', 'change', 'invalid']) {
      this.validated?.removeEventListener(name, this.onValidity, true);
      next?.addEventListener(name, this.onValidity, true);
    }
    this.validated = next;
  }

  private syncSizeObserver(): void {
    const wanted = this.observeSize && this.open && this.isConnected;
    if (!wanted) {
      this.sizeObserver?.disconnect();
      this.sizeObserver = undefined;
      return;
    }
    if (this.sizeObserver) return;
    if (typeof ResizeObserver === 'undefined') {
      reportMissing('ResizeObserver');
      return;
    }
    this.sizeObserver = new ResizeObserver((entries) => {
      const rect = entries.at(-1)?.contentRect;
      if (!rect || this.sizeFrame) return;
      this.sizeFrame = requestAnimationFrame(() => {
        this.sizeFrame = 0;
        this.emit('resize', { width: rect.width, height: rect.height });
      });
    });
    this.sizeObserver.observe(this);
  }

  private releaseResources(): void {
    for (const timer of this.expiry.values()) clearTimeout(timer);
    this.expiry.clear();
    this.sizeObserver?.disconnect();
    this.sizeObserver = undefined;
    if (this.sizeFrame) cancelAnimationFrame(this.sizeFrame);
    this.sizeFrame = 0;
    for (const name of ['input', 'change', 'invalid'])
      this.validated?.removeEventListener(name, this.onValidity, true);
    this.validated = undefined;
    releaseOpenSlot(this);
  }

  private report(name: string, since: number): void {
    this.onMetrics?.({ name, duration: performance.now() - since });
  }

  private renderBody() {
    const list = Array.isArray(this.messages) ? this.messages : [];
    if (!this.virtualizeMessages || list.length <= 20)
      return this.renderMessages();
    const size = 10 + Math.max(0, this.overscan) * 2;
    const start = Math.min(
      Math.max(0, this.firstMessage - this.overscan),
      Math.max(0, list.length - size),
    );
    return html`<div
      part="virtual"
      tabindex="0"
      @scroll=${(event: Event) => {
        this.firstMessage = Math.floor(
          (event.currentTarget as HTMLElement).scrollTop / 24,
        );
      }}
    >
      <ul
        part="messages"
        style=${`padding-block:${start * 24}px ${Math.max(0, list.length - start - size) * 24}px;margin:0`}
      >
        ${list
          .slice(start, start + size)
          .map(
            (text, index) =>
              html`<li
                style="block-size:24px"
                aria-setsize=${list.length}
                aria-posinset=${start + index + 1}
              >
                ${text}
              </li>`,
          )}
      </ul>
    </div>`;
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
    this.addEventListener('keydown', this.onKeyDown);
    this.addEventListener('compositionstart', this.onCompositionStart);
    this.addEventListener('compositionend', this.onCompositionEnd);
    this.addEventListener('error', this.onSlottedError, true);
    if (!this.hasUpdated && this.defaultOpen === false) this.open = false;
    if (this.persistent && this.id) {
      try {
        if (localStorage.getItem(`war-alert:dismissed:${this.id}`))
          this.open = false;
      } catch {
        /* storage may be unavailable */
      }
    }
    this.requestUpdate();
  }

  /** Reports a failure of slotted content and shows the fallback. */
  reportContentError(error: unknown): void {
    this.failed = true;
    this.contentErrorCallback?.(error);
    this.emit('content-error', { error });
  }

  private readonly onSlottedError = (event: Event): void => {
    if (!this.fallback || event.target === this) return;
    if ((event.target as Element).getAttribute?.('slot') === 'icon') return;
    this.reportContentError((event as ErrorEvent).error ?? event.type);
  };

  override disconnectedCallback(): void {
    if (this.placer.isMoving) {
      super.disconnectedCallback();
      return;
    }
    this.releaseResources();
    this.removeEventListener('keydown', this.onKeyDown);
    this.removeEventListener('compositionstart', this.onCompositionStart);
    this.removeEventListener('compositionend', this.onCompositionEnd);
    this.removeEventListener('error', this.onSlottedError, true);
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

  private renderStarted = 0;

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (this.onMetrics) this.renderStarted = performance.now();
    if (changed.has('open') && this.open) {
      const slot = requestOpenSlot(this, this.maxConcurrentOpen, () => {
        this.rateLimited = false;
      });
      this.rateLimited = !slot;
    }
    if (changed.has('open') && !this.open) releaseOpenSlot(this);
    if (changed.has('inheritSeverity')) {
      if (this.inheritSeverity) this.severityContext.start();
      else this.severityContext.stop();
    }
  }

  protected override updated(changed: PropertyValues<this>): void {
    this.syncTokens();
    this.syncExpiry();
    this.syncValidation();
    this.syncSizeObserver();
    const visibleNow = this.open && !this.rules.blocked && !this.rateLimited;
    if (visibleNow !== this.wasVisible) {
      this.wasVisible = visibleNow;
      if (visibleNow) this.focusOnOpen();
    }
    if (this.onMetrics && this.renderStarted)
      this.report('render', this.renderStarted);
    // A slot is held only while the enter sequence runs.
    if (
      this.maxConcurrentOpen > 0 &&
      visibleNow &&
      (changed.has('open') || changed.has('rateLimited' as keyof WarAlert))
    )
      setTimeout(() => releaseOpenSlot(this), this.transitionDuration);
    if (
      changed.has('politeness') &&
      changed.get('politeness') !== undefined &&
      this.politeness === 'assertive'
    )
      this.reannounce();
    this.syncIndicator();
    this.syncIconListeners();
    historyLimit = Math.max(0, this.historySize);
    if (
      changed.has('queue') ||
      changed.has('queuePriority') ||
      changed.has('open')
    )
      this.syncQueue();
    if (changed.has('open')) this.emit('open-change', { open: this.open });
    if (changed.has('open') && this.#ready) {
      if (this.open) {
        if (this.syncAcrossTabs && this.effectiveSeverity === 'error')
          this.rules.broadcast('show');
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
    const running = this.open && !this.waiting && visibleNow;
    if (
      running &&
      (!this.#armed ||
        changed.has('duration') ||
        changed.has('autoClose') ||
        changed.has('durationBySeverity'))
    )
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
    if (this.composing) {
      this.pendingClose = true;
      return false;
    }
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
    this.focusOnClose();
    if (this.syncAcrossTabs) this.rules.broadcast('dismiss');
    if (this.transitionDuration > 0 && !this.testMode) {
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
      ?data-directional=${this.directionalIcon}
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
      >${
        this.priority !== 'all'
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
          : nothing
      }`;
  }

  override render() {
    const visible =
      this.open &&
      !this.collapsed &&
      !this.waiting &&
      !this.rateLimited &&
      !this.rules.blocked;
    if (visible) this.realized = true;
    else if (this.releaseContent) this.realized = false;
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
      <span class="sr-only" data-announce></span>
      <div
        data-testid=${this.partTestId('base') ?? nothing}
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
          aria-label=${this.getAttribute('aria-label') ?? nothing}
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
                    ${
                      this.media
                        ? html`<img
                            part="media"
                            src=${this.media}
                            alt=${this.mediaAlt}
                          />`
                        : nothing
                    }
                    <div part="text">
                      <span class="sr-only"
                        >${this.severityLabel(name, definition)}.
                        ${this.statusText}</span
                      >${
                        this.loading
                          ? html`<span part="skeleton" aria-hidden="true"
                              ><i></i><i></i
                            ></span>`
                          : html`${
                                this.heading
                                  ? html`<strong part="title" id="title"
                                      >${this.heading}</strong
                                    >`
                                  : nothing
                              }${
                                this.description
                                  ? html`<span
                                      part="description"
                                      id="description"
                                      >${this.description}</span
                                    >`
                                  : nothing
                              }<span
                                part="body"
                                data-clamped=${this.clamped() ? 'true' : nothing}
                                style=${this.clamped() ? `--alert-lines:${this.maxLines}` : nothing}
                                ><span ?hidden=${this.failed}
                                  >${
                                    this.lazyContent && !this.realized
                                      ? nothing
                                      : html`<slot></slot>`
                                  }</span
                                >${
                                  this.failed
                                    ? html`<span part="fallback"
                                        >${
                                          this.fallback ||
                                          this.localize.message('alertFallback')
                                        }</span
                                      >`
                                    : nothing
                                }${
                                  this.count !== undefined && this.countMessages
                                    ? html`<span part="count"
                                        >${pluralMessage(
                                          this.count,
                                          this.countMessages,
                                          this.locale,
                                        )}</span
                                      >`
                                    : nothing
                                }${
                                  this.validationText
                                    ? html`<span part="validation"
                                        >${this.validationText}</span
                                      >`
                                    : nothing
                                }${this.renderBody()}</span
                              >${
                                this.expandable && this.maxLines > 0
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
                                  : nothing
                              }${this.renderSecondary()}${
                                this.timestamp || this.meta
                                  ? html`<span part="meta"
                                      >${
                                        this.timestamp
                                          ? html`<time
                                              datetime=${this.timestamp}
                                              >${
                                                this.formatTimestamp
                                                  ? this.formatDate(
                                                      this.timestamp,
                                                    )
                                                  : this.timestamp
                                              }</time
                                            >`
                                          : nothing
                                      }${this.timestamp && this.meta ? ' · ' : ''}${this.meta}</span
                                    >`
                                  : nothing
                              }`
                      }
                    </div>
                  </div>`
              : nothing
          }
        </div>
        ${
          visible
            ? html`<span part="actions"><slot name="actions"></slot></span
                >${this.renderActions()}`
            : nothing
        }
        ${
          visible && (this.dismissible || this.closable) && this.closeButton
            ? html`<button
                part="close"
                type="button"
                data-testid=${this.partTestId('close') ?? nothing}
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
      ${
        visible &&
        this.showProgress &&
        this.autoClose &&
        this.effectiveDuration() > 0
          ? html`<span
              part="progress"
              data-type=${this.progressType}
              ?data-paused=${this.paused}
              style=${`--alert-duration:${this.testMode ? 0 : this.effectiveDuration()}ms`}
              role="progressbar"
              aria-label=${this.localize.message('alertDismiss')}
              aria-valuemin="0"
              aria-valuemax=${this.effectiveDuration()}
              aria-valuenow=${
                this.testMode
                  ? this.effectiveDuration()
                  : this.remainingTime || this.effectiveDuration()
              }
              aria-valuetext=${`${this.formatNumber(
                Math.ceil(
                  (this.testMode
                    ? this.effectiveDuration()
                    : this.remainingTime || this.effectiveDuration()) / 1000,
                ),
                { style: 'unit', unit: 'second' },
              )}`}
            ></span>`
          : nothing
      }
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

/** Detail types of the public events. */
export interface WarAlertEventMap {
  'war-dismiss': CustomEvent<{ severity: string }>;
  'war-close': CustomEvent<{ severity: string }>;
  'war-open-change': CustomEvent<{ open: boolean }>;
  'war-action': CustomEvent<{ actionId: string }>;
  'war-undo': CustomEvent<{ actionId: string }>;
  'war-form-submit': CustomEvent<{ values: { [name: string]: string } }>;
  'war-state-change': CustomEvent<{ from: string; to: string }>;
  'war-escalate': CustomEvent<{ severity: string }>;
  'war-resize': CustomEvent<{ width: number; height: number }>;
  'war-content-error': CustomEvent<{ error: unknown }>;
}

export type { WarAlertAction, WarAlertFormControl } from './actions.js';
export type { WarAlertPluralForms } from './format.js';
export type { WarAlertSelection, WarAlertStore } from './rules.js';
export type {
  WarAlertBuiltinSeverity,
  WarAlertPoliteness,
  WarAlertSeverity,
} from './severity.js';
