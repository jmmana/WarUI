import type * as Actions from './features/actions.js';
import type { PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import type { WarAppearance } from '../../base/variants.js';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import type { WarAlertAction, WarAlertFormControl } from './actions.js';
import { alertFeatureStyles, alertStyles } from './alert-styles.js';
import type { WarAlertPluralForms } from './format.js';
import type { PlacementController } from './placement.js';
import type { RulesController, WarAlertSelection, WarAlertStore } from './rules.js';
import { releaseOpenSlot } from './scheduler.js';
import { SeverityContext } from './severity-context.js';
import { defineSeverity, knownSeverities, severityChanges, type WarAlertBuiltinSeverity, type WarAlertSeverity } from './severity.js';
import { en as alertEnglish } from '@warlockcode/warui-core/i18n/messages/alert';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';
import { defaultTrue } from './alert-constants.js';
import { getAlertHost } from './alert-host.js';
import { getAlertInternals } from './alert-internals.js';

import { rules, placer, showCount, resetShowCount, suppress, clearSuppression, isSuppressed, showNow, cancelEscalation, replace, emitRule } from './alert-rules-api.js';
import { reannounce, getAccessibilitySnapshot, focusables, onKeyDown, onCompositionStart, onCompositionEnd, focusOnOpen, focusOnClose } from './alert-accessibility.js';
import { applyBrandTokens, inspectTokens, formatNumber, formatDate, locale, syncTokens, partTestId, effectiveSeverity, requestedSeverity, severityLabel, moreLabel, lessLabel, clamped } from './alert-theming.js';
import { state, close, hide, show, toggle, setLifecycle, dismiss, onDismiss, target } from './alert-visibility.js';
import { remainingTime, effectiveDuration, armTimer, runTimer, syncPause, onEnter, onLeave, onFocusIn, onFocusOut } from './alert-timer.js';
import { onValidity, syncValidation, syncSizeObserver, releaseResources, report, reportContentError, onSlottedError, willUpdate } from './alert-observers.js';
import { onSeverityRegistered, onIconError, onIconLoad, clearIconListeners, syncIconListeners, onIconSlot, syncIndicator, renderIcon } from './alert-icons.js';
import { renderBody, renderMessages, renderSecondary } from './alert-render.js';
import { render } from './alert-render-shell.js';

export type { WarAlertDensity, WarAlertAccentPosition, WarAlertSurface, WarAlertEventMap } from './alert-types.js';

registerMessages('alert', 'en', alertEnglish);

const queues = new Map<string, Set<WarAlert>>();

const dismissedHistory: WarAlert[] = [];

let historyLimit = 10;

export type { WarAlertAction, WarAlertFormControl } from './actions.js';

export type { WarAlertPluralForms } from './format.js';

export type { WarAlertSelection, WarAlertStore } from './rules.js';

export type {
  WarAlertBuiltinSeverity,
  WarAlertPoliteness,
  WarAlertSeverity,
} from './severity.js';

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

  /** Loaded when one of their properties is set; `alert/full` loads all. */
  static override features = defineFeatures({
    actions: {
      props: {
        primaryAction: undefined,
        secondaryActions: undefined,
        undoAction: undefined,
        formControls: undefined,
        actionLoading: undefined,
        actionDisabled: undefined,
        confirmDestructive: false,
        maxVisibleActions: 0,
        actionsDisabled: false,
        updateOnAction: false,
        actionCallback: undefined,
        undoCallback: undefined,
      },
      load: () => import('./features/actions.js'),
    },
    rules: {
      props: {
        when: undefined,
        visible: undefined,
        suppressible: false,
        suppressionKey: '',
        visibleFrom: '',
        visibleUntil: '',
        now: undefined,
        maxShows: 0,
        frequency: 0,
        escalateAfter: 0,
        escalatedSeverity: '',
        store: undefined,
        select: undefined,
        group: '',
        groupPolicy: 'all',
        deferUntil: 'none',
        deferCondition: undefined,
        syncAcrossTabs: false,
        broadcastKey: '',
        featureFlag: '',
        experimentVariant: '',
        flagProvider: undefined,
        flagFallback: false,
      },
      load: () => import('./features/rules.js'),
    },
    placement: {
      props: {
        placement: 'inline',
        placementBreakpoints: undefined,
        position: 'top-end',
        bannerTarget: undefined,
        sticky: false,
        fixed: false,
        offset: 0,
        stack: '',
        stackGap: 8,
        stackOffset: 56,
        avoidCollisions: '',
        collisionPadding: 8,
        portal: false,
        portalHost: undefined,
        maxWidth: '',
        measure: 0,
        align: 'start',
        safeArea: false,
        safeAreaPadding: 0,
        anchor: undefined,
        side: 'bottom',
      },
      load: () => import('./features/placement.js'),
    },
  });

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

  private readonly localize = new LocalizeController(this);

  private readonly severityContext = new SeverityContext(this, () =>
    this.requestUpdate(),
  );

  private readonly iconImages = new Set<HTMLImageElement>();

  private readonly failedImages = new WeakSet<HTMLImageElement>();

  private externalIndicator?: HTMLElement;

  private get rules(): RulesController | undefined { return rules(getAlertHost(this)); }

  private get placer(): PlacementController | undefined { return placer(getAlertHost(this)); }

  private appliedTokens: string[] = [];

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

  /** Times this alert was displayed (stored per suppression key or id). */
  get showCount(): number { return showCount(getAlertHost(this)); }

  resetShowCount(): void { resetShowCount(getAlertHost(this)); }

  /** Remembers that the user does not want to see this alert again. */
  suppress(): void { suppress(getAlertHost(this)); }

  clearSuppression(): void { clearSuppression(getAlertHost(this)); }

  isSuppressed(): boolean { return isSuppressed(getAlertHost(this)); }

  /** Ends a deferral and shows immediately. */
  showNow(): void { showNow(getAlertHost(this)); }

  cancelEscalation(): void { cancelEscalation(getAlertHost(this)); }

  /** Updates this alert in place, keeping its position and stack slot. */
  replace(content: { severity?: string; heading?: string; description?: string; message?: string; }): void { replace(getAlertHost(this), content); }

  /** @internal Used by the visibility rules. */
  emitRule(name: 'escalate', detail: { severity: string }): void { emitRule(getAlertHost(this), name, detail); }

  /** Forces screen readers to announce the current content again. */
  reannounce(): void { reannounce(getAlertHost(this)); }

  /** Serializable description of what assistive technology gets. */
  getAccessibilitySnapshot(): { role: string; name: string; description: string; politeness: string; focusable: string[]; } { return getAccessibilitySnapshot(getAlertHost(this)); }

  private focusables(): HTMLElement[] { return focusables(getAlertHost(this)); }

  /** Applies a whole token package in one call. */
  applyBrandTokens(theme: { [token: string]: string }): void { applyBrandTokens(getAlertHost(this), theme); }

  /** Public tokens with their description and computed value. */
  inspectTokens(): { name: string; description: string; value: string }[] { return inspectTokens(getAlertHost(this)); }

  formatNumber(value: number, options?: Intl.NumberFormatOptions): string { return formatNumber(getAlertHost(this), value, options); }

  formatDate(value: string): string { return formatDate(getAlertHost(this), value); }

  private get locale(): string { return locale(getAlertHost(this)); }

  private syncTokens(): void { syncTokens(getAlertHost(this)); }

  private partTestId(suffix: string): string | undefined { return partTestId(getAlertHost(this), suffix); }

  private readonly onKeyDown = (event: KeyboardEvent): void => onKeyDown(getAlertHost(this), event);

  private readonly onCompositionStart = (): void => onCompositionStart(getAlertHost(this));

  private readonly onCompositionEnd = (): void => onCompositionEnd(getAlertHost(this));

  private focusOnOpen(): void { focusOnOpen(getAlertHost(this)); }

  private focusOnClose(): void { focusOnClose(getAlertHost(this)); }

  private readonly onValidity = (event: Event): void => onValidity(getAlertHost(this), event);

  private syncValidation(): void { syncValidation(getAlertHost(this)); }

  private syncSizeObserver(): void { syncSizeObserver(getAlertHost(this)); }

  private releaseResources(): void { releaseResources(getAlertHost(this)); }

  private report(name: string, since: number): void { report(getAlertHost(this), name, since); }

  private renderBody() { return renderBody(getAlertHost(this)); }

  /** `closed`, `entering`, `open` or `exiting`. */
  get state(): 'closed' | 'entering' | 'open' | 'exiting' { return state(getAlertHost(this)); }

  /** Milliseconds left before auto-close (0 when no timer runs). */
  get remainingTime(): number { return remainingTime(getAlertHost(this)); }

  /** Alerts dismissed in this page, newest last (capped by `historySize`). */
  get history(): readonly WarAlert[] {
    return [...dismissedHistory];
  }

  /** Closes the alert (alias of `dismiss()`). */
  close(): boolean { return close(getAlertHost(this)); }

  hide(): boolean { return hide(getAlertHost(this)); }

  show(): void { show(getAlertHost(this)); }

  toggle(): void { toggle(getAlertHost(this)); }

  /** Reopens the most recently dismissed alert; returns it. */
  restoreLast(): WarAlert | undefined {
    const last = dismissedHistory.pop();
    last?.show();
    return last;
  }

  private effectiveDuration(): number { return effectiveDuration(getAlertHost(this)); }

  private armTimer(): void { armTimer(getAlertHost(this)); }

  private runTimer(): void { runTimer(getAlertHost(this)); }

  private syncPause(): void { syncPause(getAlertHost(this)); }

  private readonly onEnter = (): void => onEnter(getAlertHost(this));

  private readonly onLeave = (): void => onLeave(getAlertHost(this));

  private readonly onFocusIn = (): void => onFocusIn(getAlertHost(this));

  private readonly onFocusOut = (): void => onFocusOut(getAlertHost(this));

  private setLifecycle(next: 'closed' | 'entering' | 'open' | 'exiting'): void { setLifecycle(getAlertHost(this), next); }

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
    const internals = getAlertInternals(this);
    if (internals.queueName !== this.queue) {
      if (internals.queueName) {
        queues.get(internals.queueName)?.delete(this);
        WarAlert.refreshQueue(internals.queueName);
      }
      internals.queueName = this.queue;
      if (this.queue) {
        if (!queues.has(this.queue)) queues.set(this.queue, new Set());
        queues.get(this.queue)?.add(this);
      }
    }
    if (this.queue) WarAlert.refreshQueue(this.queue);
  }

  /** Resolved name after severity registration, optional inheritance and fallback. */
  get effectiveSeverity(): string { return effectiveSeverity(getAlertHost(this)); }

  private get requestedSeverity(): string | undefined { return requestedSeverity(getAlertHost(this)); }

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
  reportContentError(error: unknown): void { reportContentError(getAlertHost(this), error); }

  private readonly onSlottedError = (event: Event): void => onSlottedError(getAlertHost(this), event);

  override disconnectedCallback(): void {
    const internals = getAlertInternals(this);
    if (this.placer?.isMoving) {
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
    clearTimeout(internals.timer);
    clearTimeout(internals.exitTimer);
    internals.timer = undefined;
    internals.armed = false;
    if (internals.queueName) {
      queues.get(internals.queueName)?.delete(this);
      WarAlert.refreshQueue(internals.queueName);
      internals.queueName = '';
    }
    this.clearIconListeners();
    this.externalIndicator?.remove();
    this.externalIndicator = undefined;
    super.disconnectedCallback();
  }

  private renderStarted = 0;

  protected override willUpdate(changed: PropertyValues<this>): void { willUpdate(getAlertHost(this), changed); }

  protected override updated(changed: PropertyValues<this>): void {
    const internals = getAlertInternals(this);
    this.syncTokens();
    this.feature<typeof Actions>('actions')?.syncExpiry(this);
    this.syncValidation();
    this.syncSizeObserver();
    const visibleNow = this.open && !this.rules?.blocked && !this.rateLimited;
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
    if (changed.has('open') && internals.ready) {
      if (this.open) {
        if (this.syncAcrossTabs && this.effectiveSeverity === 'error')
          this.rules?.broadcast('show');
        this.setLifecycle('entering');
        this.emit('enter-start', {});
        const done = () => {
          this.setLifecycle('open');
          this.emit('enter-end', {});
        };
        if (this.transitionDuration > 0)
          internals.exitTimer = setTimeout(done, this.transitionDuration);
        else done();
      } else {
        clearTimeout(internals.exitTimer);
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
      (!internals.armed ||
        changed.has('duration') ||
        changed.has('autoClose') ||
        changed.has('durationBySeverity'))
    )
      this.armTimer();
    else if (!running && internals.armed) {
      clearTimeout(internals.timer);
      internals.timer = undefined;
      internals.armed = false;
    }
    if (!internals.ready) {
      internals.ready = true;
      this.lifecycle = this.open ? 'open' : 'closed';
    }
  }

  /** Dismisses the message and its indicator. Returns false when closed or canceled. */
  dismiss(): boolean { return dismiss(getAlertHost(this)); }

  private readonly onDismiss = (): void => onDismiss(getAlertHost(this));

  private readonly onSeverityRegistered = (event: Event): void => onSeverityRegistered(getAlertHost(this), event);

  private readonly onIconError = (event: Event): void => onIconError(getAlertHost(this), event);

  private readonly onIconLoad = (event: Event): void => onIconLoad(getAlertHost(this), event);

  private clearIconListeners(): void { clearIconListeners(getAlertHost(this)); }

  private syncIconListeners(): void { syncIconListeners(getAlertHost(this)); }

  private readonly onIconSlot = (): void => onIconSlot(getAlertHost(this));

  private get target(): Element | null { return target(getAlertHost(this)); }

  private syncIndicator(): void { syncIndicator(getAlertHost(this)); }

  private renderIcon(defaultIcon: string) { return renderIcon(getAlertHost(this), defaultIcon); }

  private severityLabel(name: string, definition: Readonly<WarAlertSeverity>,): string { return severityLabel(getAlertHost(this), name, definition); }

  private moreLabel(): string { return moreLabel(getAlertHost(this)); }

  private lessLabel(): string { return lessLabel(getAlertHost(this)); }

  private clamped(): boolean { return clamped(getAlertHost(this)); }

  private renderMessages() { return renderMessages(getAlertHost(this)); }

  private renderSecondary() { return renderSecondary(getAlertHost(this)); }

  override render() { return render(getAlertHost(this)); }
}

defineWarElement('alert', WarAlert);

declare global {
  interface HTMLElementTagNameMap {
    'war-alert': WarAlert;
  }
}
