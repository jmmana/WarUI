import type { WarEmptyStateMessageKey, WarEmptyStateMessages } from './empty-state-messages.js';
import { html } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { toneStyles, type WarTone, type WarSize, type WarAppearance, type WarShape } from '../../base/variants.js';
import { WarElement } from '../../base/war-element.js';
import type { WarEmptyStateClock, WarEmptyStateContent, WarEmptyStateDataMessage, WarEmptyStateEventName, WarEmptyStatePerf, WarEmptyStateProducer, WarEmptyStateSampling } from './reliability.js';
import { defineFeatures } from '../../base/features.js';
import type { Persist, WarEmptyStateType, WarEmptyStatePreset, WarEmptyStateDataState, WarEmptyStateBinding, WarEmptyStateLink, WarEmptyStateStep, WarEmptyStateActionDetail, WarEmptyStateVisibilityDetail, WarEmptyStateInteractionDetail, WarEmptyStateEventMap } from './empty-state-types.js';
import { images, icons, keymap, keyboardAlternatives, text } from './empty-state-constants.js';

import { getEmptyStateHost } from './empty-state-host.js';
import { EMPTY_STATE_PROPERTIES } from './empty-state-properties.js';
import { EMPTY_STATE_LAYOUT_STYLES } from './empty-state-styles-layout.js';
import { EMPTY_STATE_STATES_STYLES } from './empty-state-styles-states.js';
import { changeSummary, describeChanges, describe, announce, syncAccessibility, captureFocus, releaseFocus, handleKey, onFocusIn, onFocusOut } from './empty-state-accessibility.js';
import { resolvedTheme, updateContent, pause, clearFeedAnimations, loadContent, retry, destroy, readConnection, resolvedOnline, updateSkeleton, clearFilters, resetDismissal, registerPreset, show, hide, canRender } from './empty-state-content.js';
import { diagnostics, perf, eventLog, getState, recordEvent, connectVisibility, connectResize } from './empty-state-diagnostics.js';
import { openTutorial, startActionTimers, onDrop, importFiles, onBinding, bindTarget, dataState, action as actionMethod, onSlotClick, safeUrl } from './empty-state-actions.js';
import { setMessages, activeLocale, messageDirection, numberOptions, message, formattedMetric, isolate, formattedDate } from './empty-state-locale.js';
import { updated, willUpdate } from './empty-state-lifecycle.js';
import { renderGuidance } from './empty-state-render-guidance.js';
import { render, renderView } from './empty-state-render.js';

export type { WarEmptyStateType, WarEmptyStatePreset, WarEmptyStateDataState, WarEmptyStateBinding, WarEmptyStateLink, WarEmptyStateStep, WarEmptyStateActionDetail, WarEmptyStateVisibilityDetail, WarEmptyStateInteractionDetail, WarEmptyStateEventMap } from './empty-state-types.js';
export { warEmptyStateTokens, warEmptyStateReferenceStates } from './empty-state-constants.js';

export type {
  WarEmptyStateClock,
  WarEmptyStateContent,
  WarEmptyStateDataMessage,
  WarEmptyStateEventName,
  WarEmptyStatePerf,
  WarEmptyStateProducer,
  WarEmptyStateSampling,
} from './reliability.js';

/**
 * A message and optional actions for an empty or unavailable view.
 * @tag war-empty-state
 * @slot - Content to show when filled.
 * @slot image - Illustration. Use empty alt text for decorative images.
 * @slot empty - Alternate supporting content, with the body slot as a fallback.
 * @slot tooltip - Supplementary tooltip content supplied by the host.
 * @slot title - Alternate heading.
 * @slot body - Alternate supporting content.
 * @slot actions - Buttons or links that override the preset action.
 * @fires {WarEmptyStateEventMap['war-announce']} war-announce - A coalesced message committed to the polite live region.
 * @attribute aria-label - Overrides the accessible name fallback.
 * @attribute aria-labelledby - IDs of elements in the same tree that name the region.
 * @attribute aria-describedby - IDs of additional descriptions in the same tree.
 * @fires {WarEmptyStateEventMap['war-localechange']} war-localechange - The locale and direction changed after rendering.
 * @fires {CustomEvent<WarEmptyStateActionDetail>} war-action - A preset or slotted action, or one retry when the connection returns.
 * @fires {CustomEvent<WarEmptyStateVisibilityDetail>} war-show - The empty view became visible.
 * @fires {CustomEvent<WarEmptyStateVisibilityDetail>} war-hide - The empty view was hidden.
 * @fires {CustomEvent<WarEmptyStateInteractionDetail>} war-interaction - Action name and source, with no context or files.
 * @csspart title - Default heading.
 * @csspart description - Default description.
 * @fires {WarEmptyStateEventMap['war-error']} war-error - An optional content producer failed and can be retried.
 * @csspart base - Message container.
 * @csspart illustration - Illustration container.
 * @csspart action - Action container.
 * @csspart image - Illustration container.
 * @csspart actions - Action container.
 */
export class WarEmptyState extends WarElement {
  /** Loaded when one of their properties is set; `empty-state/full` loads all. */
  static override features = defineFeatures({
    persist: {
      props: { persistKey: '' },
      load: () => import('./features/persist.js'),
    },
  });

  static override properties = EMPTY_STATE_PROPERTIES;

  static override styles = [
    WarElement.styles,
    toneStyles('empty-state'),
    EMPTY_STATE_LAYOUT_STYLES,
    EMPTY_STATE_STATES_STYLES,
  ];

  /** Overrides the preset heading. */
  declare title: string;

  /** Overrides the preset supporting message. */
  declare description: string;

  /** Content preset. Empty or unknown values show custom copy. */
  declare type: WarEmptyStateType | '';

  /** Decorative built-in illustration. */
  declare illustration: keyof typeof images | '';

  /** Decorative compact icon. Takes precedence over the built-in illustration. */
  declare icon: keyof typeof icons | '';

  /** Semantic colour role. */
  declare tone: WarTone | undefined;

  /** Surface treatment. */
  declare appearance: WarAppearance | undefined;

  /** Illustration scale. */
  declare size: WarSize | undefined;

  /** Surface corner treatment. */
  declare shape: WarShape | undefined;

  /** Query displayed as literal text when there are no results. */
  declare query: string;

  /** Expandable error details. */
  declare details: string;

  /** Optional HTTP(S) or relative link for error help. */
  declare helpUrl: string;

  /** ISO date for the coming-soon preset. */
  declare date: string;

  /** Connection override. When undefined, uses the browser connection state. */
  declare online: boolean | undefined;

  /** Replaces the preset with a loading message and suppresses actions. */
  declare loading: boolean;

  declare private connectionOnline: boolean;

  /** Page or inline spacing. */
  declare variant: 'page' | 'inline' | undefined;

  /** Table layout or the ID of a host that supplies binding events. */
  declare for: string | undefined;

  /** Image placement relative to the copy. */
  declare layout: 'vertical' | 'horizontal' | undefined;

  /** Logical alignment of the content. */
  declare align: 'start' | 'center' | 'end' | undefined;

  /** Maximum readable width in characters. */
  declare maxWidth: number | undefined;

  /** Keep the message visible within its scroll container. */
  declare sticky: boolean;

  /** Sticky inset in pixels from block start. */
  declare stickyOffset: number | undefined;

  /** Adjust illustration and actions in narrow containers. */
  declare responsive: boolean;

  /** Milliseconds before the loading skeleton appears. */
  declare delay: number;

  /** Enable state transitions when motion is allowed. */
  declare transition: boolean;

  /** Show populated content from the default slot. */
  declare filled: boolean;

  declare private showSkeleton: boolean;

  private loadingTimer?: () => void;

  /** Set false to hide or disable the create action. */
  declare canCreate: boolean | undefined;

  /** Explanation shown when creation is restricted. */
  declare createReason: string;

  /** Choose whether a disallowed create action is hidden or disabled. */
  declare createDenied: 'hide' | 'disable';

  /** Offer file import and sample data, forwarding the selection to the host. */
  declare importEnabled: boolean;

  /** Number of filters to include in the clear action label. */
  declare filterCount: number;

  /** Host-provided search alternatives. */
  declare suggestions: readonly string[] | undefined;

  /** Host-provided checklist labels and completion. */
  declare steps: readonly WarEmptyStateStep[] | undefined;

  /** Available help destinations. */
  declare helpLinks: readonly WarEmptyStateLink[] | undefined;

  /** On-demand tutorial video resource. */
  declare media: WarEmptyStateLink | undefined;

  /** Label for a support action. The context is forwarded to the host. */
  declare support: string;

  /** Allow dismissal by the user. */
  declare dismissible: boolean;

  /** Optional local-storage identifier for dismissal. */
  declare persistKey: string;

  /** Delay before one automatic retry, in milliseconds. */
  declare retryIn: number;

  /** Time to offer undo, in milliseconds. */
  declare undo: number;

  /** Host data attached to action events. */
  declare actionContext: unknown;

  declare private dismissed: boolean;

  declare private remaining: number;

  declare private undoActive: boolean;

  declare private mediaOpen: boolean;

  private retryTimer?: () => void;

  private undoTimer?: () => void;

  /** Collection whose length controls the state when autoShow is enabled. */
  declare items: readonly unknown[] | undefined;

  declare autoShow: boolean;

  /** Explicit state overrides the collection and host binding. */
  declare state: WarEmptyStateDataState | undefined;

  declare filtered: boolean;

  /** Host-selected audience key. Holds no role or tenant identifiers by default. */
  declare audience: string;

  /** Key of a preset registered with registerPreset. */
  declare context: string;

  /** Host-provided audience overrides. */
  declare audiencePresets:
    Readonly<Record<string, WarEmptyStatePreset>> | undefined;

  /** Choose full output, message without actions, or hide in print. */
  declare printMode: 'full' | 'message' | 'hide' | undefined;

  declare private boundData: WarEmptyStateBinding | undefined;

  declare private shown: boolean;

  declare private registryVersion: number;

  private readonly presetsByContext = new Map<string, WarEmptyStatePreset>();

  private bindingTarget: Element | null = null;

  private visible = false;

  /** Scoped theme. Omit to inherit the surrounding theme. */
  declare theme: 'light' | 'dark' | 'auto' | 'high-contrast' | undefined;

  /** Theme in effect: own theme, else the nearest `data-theme` region. */
  get resolvedTheme(): string | undefined { return resolvedTheme(getEmptyStateHost(this)); }

  /** Layout density, independent of illustration scale. */
  declare density: 'compact' | 'comfortable' | 'spacious' | undefined;

  /** Named illustration colour scale. */
  declare palette: 'sequential' | 'diverging' | 'categorical' | undefined;

  /** Text scale, independent of illustration size. */
  declare fontScale: 'small' | 'normal' | 'large' | undefined;

  /** Automatic and manual announcements use a single polite region. */
  declare announceLevel: 'off' | 'brief' | 'detailed';

  /** Visibility of the generated plain text representation. */
  declare textAlternative: 'hidden' | 'assistive' | 'visible';

  /** Plain-text supplementary details for the built-in tooltip trigger. */
  declare tooltip: string;

  /** Open the tooltip when its trigger receives focus. */
  declare showOnFocus: boolean;

  /** Respect the system motion preference or explicitly override it. */
  declare motion: 'auto' | 'reduce' | 'full';

  /** Keep internal and directly slotted controls at least 44 CSS pixels high. */
  declare touchTargets: boolean;

  /** Native keyboard behavior and the tooltip dismissal key, for help screens. */
  readonly keymap = keymap;

  /** Instructions for pointer-free alternatives to dropping files and hovering. */
  readonly keyboardAlternatives = keyboardAlternatives;

  declare private tooltipOpen: boolean;

  declare private selectedSuggestion: string;

  private tooltipHovered = false;

  private tooltipFocused = false;

  private syncObserver?: MutationObserver;

  private referenceObserver?: MutationObserver;

  private missingNameReported = false;

  private focusBeforeUpdate: Element | null = null;

  private focusedControl: Element | null = null;

  private outsideFocus: HTMLElement | null = null;

  private announcementTimer?: ReturnType<typeof setTimeout>;

  private snapshot?: {
    title: string;
    message: string;
    illustration: string;
    actions: string;
  };

  private summary = '';

  private committedAnnouncement = '';

  /** Latest committed description of what changed. */
  get changeSummary(): string { return changeSummary(getEmptyStateHost(this)); }

  /** Read the latest change summary without moving focus. */
  describeChanges(): string { return describeChanges(getEmptyStateHost(this)); }

  /** Read the rendered illustration, copy and available controls as text. */
  describe(): string { return describe(getEmptyStateHost(this)); }

  /** Queue a polite message. The final message in a burst is spoken. */
  announce(message: string): void { announce(getEmptyStateHost(this), message); }

  /** Focus the message programmatically without adding another Tab stop. */
  override focus(options?: FocusOptions): void {
    const section = this.renderRoot?.querySelector<HTMLElement>('section');
    if (section) section.focus(options);
    else super.focus(options);
  }

  private readonly syncAccessibility = (): void => syncAccessibility(getEmptyStateHost(this));

  private readonly captureFocus = (event: FocusEvent): void => captureFocus(getEmptyStateHost(this), event);

  private readonly releaseFocus = (event: FocusEvent): void => releaseFocus(getEmptyStateHost(this), event);

  private readonly handleKey = (event: KeyboardEvent): void => handleKey(getEmptyStateHost(this), event);

  private restoreFocus(old: Element | null): void {
    if (
      !old ||
      (this.canRender &&
        old.isConnected &&
        !old.closest(':disabled, [aria-disabled=true], [hidden]'))
    )
      return;
    const active = (this.getRootNode() as Document | ShadowRoot).activeElement;
    if (
      active &&
      active !== this &&
      active !== old &&
      active !== this.ownerDocument.body
    )
      return;
    this.focusedControl = null;
    if (this.canRender) {
      const video = this.renderRoot.querySelector<HTMLElement>('video');
      if (this.mediaOpen && old.matches('[data-tutorial]') && video)
        video.focus();
      else this.focus();
    } else if (this.outsideFocus?.isConnected) this.outsideFocus.focus();
    else if (!this.hidden) super.focus();
  }

  /** Locale override for both message selection and formatting. */
  declare locale: string | undefined;

  /** Built-in copy overrides, with typed placeholders and plural/select rules. */
  declare messages: WarEmptyStateMessages | undefined;

  /** Formatting options for numeric labels. */
  declare numberFormat: Intl.NumberFormatOptions | undefined;

  /** Formatting options for absolute dates. */
  declare dateFormat: Intl.DateTimeFormatOptions | undefined;

  declare calendar: string | undefined;

  declare timeZone: string | undefined;

  declare relativeDate: boolean;

  /** Isolate directional user content, enabled by default. */
  declare bidi: boolean;

  /** Middle abbreviation limit for query and suggestion labels. */
  declare abbreviate: number | undefined;

  declare numberingSystem: string | undefined;

  /** Enable sorting of copied suggestions using the locale and these options. */
  declare collator: Intl.CollatorOptions | undefined;

  /** Optional numeric metric displayed below the primary message. */
  declare metric: number | undefined;

  declare currency: string | undefined;

  declare unit: string | undefined;

  /** Hint for a metric unit; conversions and source values are owned by the host. */
  declare unitSystem: 'metric' | 'imperial' | undefined;

  declare pseudoLocale: boolean;

  declare writingMode:
    'horizontal-tb' | 'vertical-rl' | 'vertical-lr' | undefined;

  declare lineHeight: number | undefined;

  private renderedLocale?: string;

  /** Opt-in budget for the JavaScript update phase, in milliseconds. */
  declare renderBudget: number | undefined;

  private latestPerf?: WarEmptyStatePerf;

  private updateStarted?: number;

  /** Maximum rendered entries per guidance list when a limit is set. */
  declare maxPoints: number | undefined;

  /** Select the first entries or sample positions across the whole list. */
  declare sampling: WarEmptyStateSampling | undefined;

  /** Animate changed feed text when motion is allowed. */
  declare animateContent: boolean;

  /** Defer decorative built-in artwork until the instance intersects the viewport. */
  declare lazyParts: boolean;

  declare private readyArt: boolean;

  /** Observe host width and use the compact layout below minSize. */
  declare resizeMode: 'compact' | undefined;

  declare minSize: number | undefined;

  declare private compact: boolean;

  private stopVisibility?: () => void;

  private stopResize?: () => void;

  private pendingContent: WarEmptyStateContent = {};

  private paused = false;

  private feedAnimations = new Map<Element, Animation>();

  private producer?: WarEmptyStateProducer;

  private recovery?: AbortController;

  private producerFailed = false;

  /** Whether the last content producer failed. */
  declare errorState: boolean;

  /** Show the invalid data message without scanning application records. */
  declare invalid: boolean;

  /** Override the message copy for empty, loading, partial or invalid data. */
  declare emptyBodies:
    Partial<Record<WarEmptyStateDataMessage, WarEmptyStateContent>> | undefined;

  /** Include internal stable test selectors and record recent event names. */
  declare testHooks: boolean;

  private recordedEvents: WarEmptyStateEventName[] = [];

  /** Use a fixed locale and UTC for coming-soon dates. */
  declare fixedLocale: string | undefined;

  /** Optional scheduling source for skeleton, undo and retry timers. */
  declare clock: WarEmptyStateClock | undefined;

  /** Defer the tutorial chunk until its button is activated. */
  declare lazy: boolean;

  declare private tutorialStatus: 'closed' | 'loading' | 'open' | 'failed';

  private tutorialGeneration = 0;

  private renderTutorial?: typeof import('./tutorial.js').renderTutorial;

  /** Return strictly local measurements and event names when enabled. */
  diagnostics() { return diagnostics(getEmptyStateHost(this)); }

  private readonly openTutorial = async (): Promise<void> => openTutorial(getEmptyStateHost(this));

  /** Optional connected element to focus after removal while focus was inside. */
  restoreFocusTo?: HTMLElement;

  private hadFocus = false;

  /** Latest measured update. Reporting is opt-in through renderBudget. */
  get perf(): WarEmptyStatePerf | undefined { return perf(getEmptyStateHost(this)); }

  get eventLog(): readonly WarEmptyStateEventName[] { return eventLog(getEmptyStateHost(this)); }

  /** Resolved view flags for host tests, without caller-supplied content or data. */
  getState() { return getState(getEmptyStateHost(this)); }

  /** Apply only supplied fields. Lit coalesces synchronous writes into one update. */
  updateContent(content: WarEmptyStateContent): void { updateContent(getEmptyStateHost(this), content); }

  /** Pause feed updates. The newest value per field is applied on resume. */
  pause(paused = true): void { pause(getEmptyStateHost(this), paused); }

  private clearFeedAnimations(): void { clearFeedAnimations(getEmptyStateHost(this)); }

  /** Apply an optional host producer atomically and retain existing copy if it fails. */
  async loadContent(producer: WarEmptyStateProducer): Promise<boolean> { return loadContent(getEmptyStateHost(this), producer); }

  /** Retry the most recent failed producer. */
  retry(): Promise<boolean> { return retry(getEmptyStateHost(this)); }

  /** Detach this instance and release pending work. It can be reattached. */
  destroy(): void { destroy(getEmptyStateHost(this)); }

  private recordEvent(event: WarEmptyStateEventName): void { recordEvent(getEmptyStateHost(this), event); }

  private readonly onFocusIn = (): void => onFocusIn(getEmptyStateHost(this));

  private readonly onFocusOut = (event: FocusEvent): void => onFocusOut(getEmptyStateHost(this), event);

  private connectVisibility(): void { connectVisibility(getEmptyStateHost(this)); }

  private connectResize(): void { connectResize(getEmptyStateHost(this)); }

  constructor() {
    super();
    this.title = '';
    this.description = '';
    this.type = '';
    this.illustration = '';
    this.icon = '';
    this.query = '';
    this.details = '';
    this.helpUrl = '';
    this.date = '';
    this.loading = false;
    this.connectionOnline = true;
    this.sticky = false;
    this.responsive = false;
    this.delay = 0;
    this.transition = false;
    this.filled = false;
    this.showSkeleton = false;
    this.createReason = '';
    this.createDenied = 'hide';
    this.importEnabled = false;
    this.filterCount = 0;
    this.support = '';
    this.dismissible = false;
    this.persistKey = '';
    this.retryIn = 0;
    this.undo = 0;
    this.dismissed = false;
    this.remaining = 0;
    this.undoActive = false;
    this.mediaOpen = false;
    this.autoShow = false;
    this.filtered = false;
    this.audience = '';
    this.context = '';
    this.shown = true;
    this.registryVersion = 0;
    this.announceLevel = 'brief';
    this.textAlternative = 'hidden';
    this.tooltip = '';
    this.showOnFocus = true;
    this.tooltipOpen = false;
    this.motion = 'auto';
    this.touchTargets = true;
    this.selectedSuggestion = '';
    this.bidi = true;
    this.relativeDate = false;
    this.pseudoLocale = false;
    this.animateContent = false;
    this.lazyParts = false;
    this.readyArt = true;
    this.compact = false;
    this.errorState = false;
    this.invalid = false;
    this.testHooks = false;
    this.tutorialStatus = 'closed';
    this.lazy = true;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const view = this.ownerDocument.defaultView;
    this.readConnection();
    if (this.dataState === 'loading') this.updateSkeleton();
    if (this.hasUpdated) {
      this.startActionTimers();
      this.bindTarget();
      this.connectVisibility();
      this.connectResize();
    }
    this.addEventListener('focusin', this.onFocusIn);
    this.addEventListener('focusout', this.onFocusOut);
    this.addEventListener('click', this.onSlotClick);
    this.addEventListener('focusin', this.captureFocus);
    this.addEventListener('focusout', this.releaseFocus);
    this.addEventListener('keydown', this.handleKey);
    this.syncObserver = new MutationObserver(() => {
      this.syncAccessibility();
      this.restoreFocus(this.focusedControl);
    });
    this.syncObserver.observe(this, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: [
        'aria-label',
        'aria-labelledby',
        'aria-describedby',
        'aria-hidden',
        'aria-disabled',
        'alt',
        'disabled',
        'hidden',
        'slot',
      ],
    });
    this.referenceObserver = new MutationObserver(this.syncAccessibility);
    if (this.hasUpdated) this.syncAccessibility();
    view?.addEventListener('online', this.readConnection);
    view?.addEventListener('offline', this.readConnection);
    this.disposables.add(() => {
      this.stopVisibility?.();
      this.stopResize?.();
      this.stopVisibility = undefined;
      this.stopResize = undefined;
      this.clearFeedAnimations();
      this.tutorialGeneration++;
      if (this.tutorialStatus === 'loading') this.tutorialStatus = 'closed';
      this.recovery?.abort();
      this.removeEventListener('focusin', this.onFocusIn);
      this.removeEventListener('focusout', this.onFocusOut);
      const focusTarget = this.restoreFocusTo;
      if (this.hadFocus && focusTarget) {
        queueMicrotask(() => {
          if (
            !this.isConnected &&
            focusTarget.isConnected &&
            !this.ownerDocument.activeElement?.matches(':not(body, html)')
          ) {
            focusTarget.focus();
          }
        });
      }
      this.hadFocus = false;
      this.bindingTarget?.removeEventListener(
        'war-empty-state-data',
        this.onBinding,
      );
      this.bindingTarget = null;
      this.loadingTimer?.();
      this.retryTimer?.();
      this.undoTimer?.();
      this.removeEventListener('click', this.onSlotClick);
      this.removeEventListener('focusin', this.captureFocus);
      this.removeEventListener('focusout', this.releaseFocus);
      this.removeEventListener('keydown', this.handleKey);
      this.syncObserver?.disconnect();
      this.referenceObserver?.disconnect();
      clearTimeout(this.announcementTimer);
      view?.removeEventListener('online', this.readConnection);
      view?.removeEventListener('offline', this.readConnection);
    });
  }

  private readonly readConnection = (): void => readConnection(getEmptyStateHost(this));

  private get resolvedOnline(): boolean { return resolvedOnline(getEmptyStateHost(this)); }

  private updateSkeleton(): void { updateSkeleton(getEmptyStateHost(this)); }

  /** Request that the host clear search and filter selections. */
  clearFilters(): void { clearFilters(getEmptyStateHost(this)); }

  /** Restore a dismissed state and clear its stored dismissal. */
  resetDismissal(): void { resetDismissal(getEmptyStateHost(this)); }

  private saveDismissal(dismissed: boolean): void {
    this.feature<Persist>('persist')?.save(this, dismissed);
  }

  /** Reads a stored dismissal once the persist feature has loaded. */
  private persistedFor: string | undefined;

  private syncDismissal(): void {
    const persist = this.feature<Persist>('persist');
    if (!persist || this.persistedFor === this.persistKey) return;
    this.persistedFor = this.persistKey;
    this.dismissed = persist.read(this);
  }

  private startActionTimers(): void { startActionTimers(getEmptyStateHost(this)); }

  private readonly onDrop = (event: DragEvent): void => onDrop(getEmptyStateHost(this), event);

  private importFiles(files: FileList | null | undefined): void { importFiles(getEmptyStateHost(this), files); }

  /** Register or replace a preset scoped to this component. */
  registerPreset(key: string, preset: WarEmptyStatePreset): void { registerPreset(getEmptyStateHost(this), key, preset); }

  /** Allow the view to appear when its data state permits. */
  show(): void { show(getEmptyStateHost(this)); }

  /** Hide the view until show() is called. */
  hide(): void { hide(getEmptyStateHost(this)); }

  private readonly onBinding = (event: Event): void => onBinding(getEmptyStateHost(this), event);

  private bindTarget(): void { bindTarget(getEmptyStateHost(this)); }

  private get dataState(): WarEmptyStateDataState | undefined { return dataState(getEmptyStateHost(this)); }

  private get canRender(): boolean { return canRender(getEmptyStateHost(this)); }

  protected override updated(changed: Map<PropertyKey, unknown>): void { updated(getEmptyStateHost(this), changed); }

  protected override willUpdate(changed: Map<PropertyKey, unknown>): void { willUpdate(getEmptyStateHost(this), changed); }

  private actionMethod(action: WarEmptyStateActionDetail['action'], source: WarEmptyStateActionDetail['source'], extra: Pick<WarEmptyStateActionDetail, 'value' | 'files'> = {},): void { actionMethod(getEmptyStateHost(this), action, source, extra); }

  private readonly onSlotClick = (event: MouseEvent): void => onSlotClick(getEmptyStateHost(this), event);

  private safeUrl(input: unknown): string { return safeUrl(getEmptyStateHost(this), input); }

  /** Replace the instance catalog and update the displayed copy. */
  setMessages(messages: WarEmptyStateMessages): void { setMessages(getEmptyStateHost(this), messages); }

  private get activeLocale(): string { return activeLocale(getEmptyStateHost(this)); }

  private get messageDirection(): 'ltr' | 'rtl' { return messageDirection(getEmptyStateHost(this)); }

  private get numberOptions(): Intl.NumberFormatOptions { return numberOptions(getEmptyStateHost(this)); }

  private message(key: WarEmptyStateMessageKey, values: Readonly<Record<string, string | number>> = {},): string { return message(getEmptyStateHost(this), key, values); }

  private get formattedMetric(): string { return formattedMetric(getEmptyStateHost(this)); }

  private isolate(value: string) { return isolate(getEmptyStateHost(this), value); }

  private get formattedDate(): string { return formattedDate(getEmptyStateHost(this)); }

  private renderGuidance() { return renderGuidance(getEmptyStateHost(this)); }

  protected override render() { return render(getEmptyStateHost(this)); }

  private renderView() { return renderView(getEmptyStateHost(this)); }
}

// The first module to load owns the default tag. Other versions can opt into a prefix.
if (!globalThis.customElements?.get('war-empty-state'))
  defineWarElement('empty-state', WarEmptyState);

declare global {
  interface HTMLElementTagNameMap {
    'war-empty-state': WarEmptyState;
  }
  interface HTMLElementEventMap {
    'war-error': CustomEvent<{ error: unknown }>;
    'war-action': CustomEvent<WarEmptyStateActionDetail>;
    'war-announce': CustomEvent<{ message: string }>;
    'war-localechange': CustomEvent<{
      locale: string;
      direction: 'ltr' | 'rtl';
    }>;
    'war-show': CustomEvent<WarEmptyStateVisibilityDetail>;
    'war-hide': CustomEvent<WarEmptyStateVisibilityDetail>;
    'war-interaction': CustomEvent<WarEmptyStateInteractionDetail>;
  }
}
