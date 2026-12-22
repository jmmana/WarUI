import { type WarCollapseSource, type ChangeSnapshot, type WarCollapseItemState, type WarCollapseAlternative } from './collapse-types.js';
import { Messages } from '@warlockcode/warui-core/i18n/catalog';
import { CollapseText } from './collapse-locale.js';
import { FrameMeter, LazyFeature, observeVisible } from './reliability.js';
import { triggerButton } from './collapse-toggle.js';
import { getCollapseHost } from './collapse-host.js';
import { getItemState, keyboardAlternatives } from './collapse-accessibility.js';
import { direction, setMessages, formatMessage } from './collapse-messages.js';
import { WarElement } from '../../base/war-element.js';

/** Behavior group 1 of the collapse. */
export class CollapseBaseBehavior1 extends WarElement {
  protected source: WarCollapseSource = 'property';

  protected running?: Animation;

  protected hoverTimer?: number;

  protected stopMotionWatch?: () => void;

  protected transition?: Promise<boolean>;

  protected beforeHeight = 0;

  protected outsidePointer?: number;

  protected readonly catalog = new Messages();

  protected readonly i18n = new CollapseText(this, this.catalog, () => ({
    numberingSystem: getCollapseHost(this).numberingSystem,
    pseudo: getCollapseHost(this).pseudoLocale,
  }));

  protected langOwned = false;

  protected seenLocale?: { locale: string; direction: 'ltr' | 'rtl' };

  protected pending = new Map<string, string>();

  protected flushTimer?: number;

  protected tooltipTimers: Partial<Record<'hover' | 'tooltip', number>> = {};

  protected tooltipDismissed = false;

  protected tooltipOpenTimer?: number;

  protected positioned = false;

  protected warned = false;

  protected baseline?: ChangeSnapshot;

  protected summary = '';

  protected textObserver?: MutationObserver;

  protected readonly meter = new FrameMeter();

  protected diagRenders = 0;

  protected diagWarnings: string[] = [];

  protected readonly log: { name: string; detail: unknown; at: number }[] = [];

  protected logCount = 0;

  protected provided?: HTMLElement;

  protected providedFailure?: unknown;

  protected providedLoaded = false;

  protected providedAttempt = 0;

  protected readonly exporter = new LazyFeature(
    () => import('./export-state.js'),
    (state) => {
      this.featureState = state;
      this.setAttribute('feature-state', state);
      getCollapseHost(this).emit('feature-state', { feature: 'export', state });
    },
  );

  /** State of the lazily loaded export feature. */
  featureState: 'idle' | 'loading' | 'ready' | 'failed' = 'idle';

  protected scopeObservers: MutationObserver[] = [];

  protected brandSheet?: CSSStyleSheet;

  protected brandStyle?: HTMLStyleElement;

  protected tipState = { hover: false, tooltip: false, focus: false };

  protected stopPreview?: () => void;

  /** Native trigger, useful to host keyboard and focus adapters. */
  get triggerButton(): HTMLButtonElement | null { return triggerButton(getCollapseHost(this)); }

  override connectedCallback(): void {
    super.connectedCallback();
    const view = this.ownerDocument.defaultView;
    this.syncHostListeners(view);
    this.syncDocumentState();
    this.disposables.add(() => this.closeConnection(view));
    getCollapseHost(this).updateEmptyState();
    this.syncEmptyObserver(view);
    queueMicrotask(getCollapseHost(this).onHash);
  }

  /** Adds the host listeners and the text observer, and listens for hash changes. */
  private syncHostListeners(view: Document['defaultView']): void {
    this.addEventListener('pointerenter', getCollapseHost(this).onPointerEnter);
    this.addEventListener('pointerleave', getCollapseHost(this).onPointerLeave);
    this.addEventListener('focusin', getCollapseHost(this).onFocus);
    this.addEventListener('keydown', getCollapseHost(this).onKeydown);
    const Observer = view?.MutationObserver;
    if (Observer) {
      this.textObserver = new Observer(() => {
        if (getCollapseHost(this).textAlternative !== 'none') this.requestUpdate();
      });
      this.textObserver.observe(this, {
        childList: true,
        characterData: true,
        subtree: true,
      });
    }
    view?.addEventListener('hashchange', getCollapseHost(this).onHash);
  }

  /** Syncs the scoped theme, container and lazy parts, and listens on the document. */
  private syncDocumentState(): void {
    getCollapseHost(this).syncScopedTheme();
    this.disposables.add(() => getCollapseHost(this).unwatchScopes());
    getCollapseHost(this).observeContainer();
    if (getCollapseHost(this).lazyParts && !getCollapseHost(this).partsReady) {
      const stop = observeVisible(this, () => {
        getCollapseHost(this).partsReady = true;
      });
      this.disposables.add(stop);
    }
    this.ownerDocument.addEventListener('invalid', getCollapseHost(this).onInvalid, true);
    this.ownerDocument.addEventListener('pointerdown', getCollapseHost(this).onPointerDown);
    this.ownerDocument.addEventListener('pointerup', getCollapseHost(this).onPointerUp);
  }

  /** Removes every listener and timer added on connect and resets the transient state. */
  private closeConnection(view: Document['defaultView']): void {
    this.removeEventListener('pointerenter', getCollapseHost(this).onPointerEnter);
    this.removeEventListener('pointerleave', getCollapseHost(this).onPointerLeave);
    this.removeEventListener('focusin', getCollapseHost(this).onFocus);
    this.removeEventListener('keydown', getCollapseHost(this).onKeydown);
    this.textObserver?.disconnect();
    getCollapseHost(this).clock.clearTimeout(this.flushTimer);
    getCollapseHost(this).clock.clearTimeout(this.tooltipTimers.hover);
    getCollapseHost(this).clock.clearTimeout(this.tooltipTimers.tooltip);
    this.pending.clear();
    view?.removeEventListener('hashchange', getCollapseHost(this).onHash);
    this.stopPreview?.();
    this.ownerDocument.removeEventListener('invalid', getCollapseHost(this).onInvalid, true);
    this.ownerDocument.removeEventListener('pointerdown', getCollapseHost(this).onPointerDown);
    this.ownerDocument.removeEventListener('pointerup', getCollapseHost(this).onPointerUp);
    getCollapseHost(this).clock.clearTimeout(this.hoverTimer);
    getCollapseHost(this).clock.clearTimeout(this.tooltipOpenTimer);
    this.tooltipOpenTimer = undefined;
    this.tipState = { hover: false, tooltip: false, focus: false };
    this.tooltipDismissed = false;
    getCollapseHost(this).tooltipVisible = false;
    this.outsidePointer = undefined;
    this.stopMotionWatch?.();
    this.running?.cancel();
    this.running = undefined;
    getCollapseHost(this).revealed = getCollapseHost(this).open === true;
  }

  /** Updates the empty state when the slotted content changes. */
  private syncEmptyObserver(view: Document['defaultView']): void {
    const EmptyObserver = view?.MutationObserver;
    if (EmptyObserver) {
      const observer = new EmptyObserver(getCollapseHost(this).updateEmptyState);
      observer.observe(this, {
        childList: true,
        characterData: true,
        attributes: true,
        attributeFilter: ['slot'],
        subtree: true,
      });
      this.disposables.add(() => observer.disconnect());
    }
  }

  /** Move focus to the trigger, the one stop of the disclosure. */
  override focus(options?: FocusOptions): void {
    const trigger = this.triggerButton;
    if (trigger) trigger.focus(options);
    else super.focus(options);
  }

  /** Name, state and position of the disclosure. */
  getItemState(): WarCollapseItemState { return getItemState(getCollapseHost(this)); }

  /** Pointer-only actions that are enabled, with the key that does the same. */
  get keyboardAlternatives(): readonly WarCollapseAlternative[] { return keyboardAlternatives(getCollapseHost(this)); }

  /** Writing direction in use: pseudo mirror, `dir`, the page or the language. */
  get direction(): 'ltr' | 'rtl' { return direction(getCollapseHost(this)); }

  /** Replace or add messages for a language; returns the invalid keys with their problems. */
  setMessages(locale: string, catalog: Readonly<Record<string, unknown>>,): Record<string, string[]> { return setMessages(getCollapseHost(this), locale, catalog); }

  /** Format a message template (plain, plural or select) in the current language. */
  formatMessage(key: string, values?: Record<string, string | number>): string { return formatMessage(getCollapseHost(this), key, values); }
}
