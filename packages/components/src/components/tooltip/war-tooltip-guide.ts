import {
  autoUpdate,
  computePosition,
  flip,
  offset,
  shift,
} from '@floating-ui/dom';
import { html, nothing, type PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { activeElement, canFocus } from '../../controllers/focus-utils.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { composedParent, resolveTooltipElement } from './tooltip-geometry.js';
import {
  enqueueGuide,
  helpLink,
  joinHelp,
  numberOr,
  resetAllowance,
  setSeen,
  takeAllowance,
  wasSeen,
  type WarTooltipGuideStep,
} from './tooltip-guide-state.js';
import { tooltipGuideStyles } from './tooltip-guide-styles.js';
import { en as tooltipGuideEnglish } from '@warlockcode/warui-core/i18n/messages/tooltip-guide';
import { registerMessages } from '../../base/messages.js';

registerMessages('tooltip-guide', 'en', tooltipGuideEnglish);

type Cause =
  | 'api'
  | 'beacon'
  | 'condition'
  | 'help'
  | 'target'
  | 'escape'
  | 'dismiss'
  | 'skip'
  | 'finish'
  | 'nudge';

/**
 * Guided help companion for WarTooltip. Passive nudges and interactive guide
 * controls use different accessibility roles.
 * @tag war-tooltip-guide
 * @slot - Default anchor when a target is not supplied.
 * @csspart beacon - Focusable hotspot.
 * @csspart panel - Tooltip or nonmodal guide panel.
 * @csspart actions - Guide controls.
 * @csspart spotlight - Decorative spotlight.
 * @csspart banner - Shared help-mode banner and exit.
 * @cssprop --war-tooltip-guide-scrim - Spotlight fill.
 * @fires {CustomEvent<{cause:string;step:number}>} war-guide-show - An accepted guide displays.
 * @fires {CustomEvent<{cause:string;step:number}>} war-guide-hide - A guide closes.
 * @fires {CustomEvent<{step:number;total:number}>} war-guide-step - A sequence advances.
 * @fires {CustomEvent<{helpful:boolean;step:number;id:string}>} war-guide-feedback - Local feedback for the owner.
 * @fires {CustomEvent<{enabled:boolean}>} war-guide-help-mode - Shared help mode changes.
 */
export class WarTooltipGuide extends WarElement {
  static override styles = [WarElement.styles, ...tooltipGuideStyles];
  static override properties = {
    target: {},
    content: { type: String },
    guideTitle: { type: String, attribute: 'guide-title' },
    beacon: { type: Boolean },
    once: { type: Boolean },
    persistKey: { type: String, attribute: 'persist-key' },
    storage: { attribute: false },
    sequence: { attribute: false },
    spotlight: { type: Boolean },
    when: { attribute: false },
    cap: { attribute: false },
    priority: { type: Number },
    helpMode: { type: Boolean, attribute: 'help-mode' },
    helpGroup: { type: String, attribute: 'help-group' },
    learnMore: { type: String, attribute: 'learn-more' },
    feedback: { type: Boolean },
    waitForTarget: { type: Boolean, attribute: 'wait-for-target' },
    step: { type: Number },
    steps: { attribute: false },
    nudge: { type: Boolean },
  };

  /** Same-document selector or element. */
  declare target: string | HTMLElement | null;
  /** Plain-text guidance. */
  declare content: string;
  /** Optional text heading for the guide dialog. */
  declare guideTitle: string;
  /** Hotspot visibility and optional label or pulse. */
  declare beacon: boolean | { label?: string; pulse?: boolean };
  /** Suppress redisplay after the first appearance. */
  declare once: boolean;
  /** Shared key for seen state; storage is used only when explicitly supplied. */
  declare persistKey: string;
  /** Optional local storage adapter. */
  declare storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | null;
  /** Ordered hints with Next and Skip. */
  declare sequence: readonly {
    text: string;
    target?: string | HTMLElement;
    id?: string;
  }[];
  /** Dim around the target; click-through controls pointer access outside it. */
  declare spotlight: boolean | { padding?: number; clickThrough?: boolean };
  /** Named event count, idle time, repeat limit and cooldown. Times are milliseconds. */
  declare when: {
    event?: string;
    count?: number;
    idle?: number;
    limit?: number;
    cooldown?: number;
  } | null;
  /** Shared session and UTC-day caps. */
  declare cap: { group?: string; session?: number; daily?: number } | null;
  /** Higher priorities receive allowance first among queued guides. */
  declare priority: number;
  /** Enable the shared help mode for this group. */
  declare helpMode: boolean;
  /** Name of a help group in the current document. */
  declare helpGroup: string;
  /** HTTP(S) URL for more documentation, or a label and URL. */
  declare learnMore: string | { url: string; label?: string };
  /** Show helpful and not helpful controls. */
  declare feedback: boolean;
  /** Remain pending while the requested target is missing or hidden. */
  declare waitForTarget: boolean;
  /** Zero-based index of the current step. */
  declare step: number;
  /** Tour steps with previous, next and skip controls. */
  declare steps: readonly {
    text: string;
    target?: string | HTMLElement;
    id?: string;
  }[];
  /** Show a passive reminder. Use limit to restrict display. */
  declare nudge: boolean | { limit?: number };

  #localize = new LocalizeController(this);
  #visible = false;
  #pending = false;
  #fading = false;
  #resume = false;
  #seen = false;
  #beaconDismissed = false;
  #response = false;
  #cause: Cause = 'api';
  #waitingCause?: Cause;
  #announce = '';
  #target?: HTMLElement;
  #reconcileObserver?: MutationObserver;
  #anchorListening?: AbortController;
  #conditions?: AbortController;
  #documentListening?: AbortController;
  #untrack?: () => void;
  #positionReference?: HTMLElement;
  #positionLayer?: HTMLElement;
  #positionEpoch = 0;
  #configuration = 0;
  #idleTimer?: ReturnType<typeof setTimeout>;
  #fadeTimer?: ReturnType<typeof setTimeout>;
  #conditionCount = 0;
  #conditionShows = 0;
  #conditionLast = -Infinity;
  #nudgeShows = 0;
  #help?: ReturnType<typeof joinHelp>;
  #helpOwner = false;
  #joinedGroup: string | undefined;
  #helpPinned = false;
  #focusOrigin?: HTMLElement;

  constructor() {
    super();
    this.target = null;
    this.content = '';
    this.guideTitle = '';
    this.beacon = this.once = this.spotlight = false;
    this.persistKey = '';
    this.storage = null;
    this.sequence = [];
    this.when = this.cap = null;
    this.priority = 0;
    this.helpMode = false;
    this.helpGroup = '';
    this.learnMore = '';
    this.feedback = this.waitForTarget = false;
    this.step = 0;
    this.steps = [];
    this.nudge = false;
  }

  /** True while the guide is displayed. */
  get open(): boolean {
    return this.#visible;
  }

  /** True if an accepted request is waiting for its target. */
  get waiting(): boolean {
    return this.#pending;
  }

  /** Queue display for this turn, returning whether a surface was shown. */
  show(): Promise<boolean> {
    return this.#request('api');
  }

  /** Dismiss the guide and cancel any wait for a target. */
  hide(): void {
    this.#close('dismiss');
  }

  /** Advance to the next step or finish. */
  next(): boolean {
    return this.#navigate(1);
  }

  /** Go to the previous step. */
  previous(): boolean {
    return this.#navigate(-1);
  }

  /** End the current sequence or tour. */
  skip(): void {
    this.#close('skip');
  }

  /** Clear this guide's remembered state and its selected cap group. */
  reset(): void {
    this.#close('api');
    this.#seen = this.#beaconDismissed = false;
    this.#conditionLast = -Infinity;
    this.#conditionCount = this.#conditionShows = this.#nudgeShows = 0;
    this.step = 0;
    setSeen(this.ownerDocument, this.persistKey, this.storage, false);
    resetAllowance(this.ownerDocument, this.cap, this.storage);
    this.#trackCondition();
    this.requestUpdate();
  }

  /** Report an owner-defined event to a data condition. */
  signal(name: string): void {
    if (!this.when?.event || name !== this.when.event) return;
    this.#conditionCount++;
    this.#scheduleCondition();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.#documentListening = new AbortController();
    this.ownerDocument.addEventListener('keydown', this.#onKey, {
      signal: this.#documentListening.signal,
    });
    this.#joinHelp();
    this.#trackCondition();
    this.requestUpdate();
  }

  override disconnectedCallback(): void {
    this.#configuration++;
    this.#visible = this.#pending = this.#fading = false;
    this.#waitingCause = undefined;
    clearTimeout(this.#idleTimer);
    clearTimeout(this.#fadeTimer);
    this.#reconcileObserver?.disconnect();
    this.#reconcileObserver = undefined;
    this.#anchorListening?.abort();
    this.#anchorListening = undefined;
    this.#conditions?.abort();
    this.#documentListening?.abort();
    this.#help?.leave();
    this.#help = undefined;
    this.#joinedGroup = undefined;
    this.#resume = false;
    this.#focusOrigin = undefined;
    this.#target = undefined;
    this.#stopPositioning();
    super.disconnectedCallback();
  }

  protected override updated(changes: PropertyValues<this>): void {
    if (changes.has('helpGroup')) this.#joinHelp();
    if (changes.has('helpMode')) this.#help?.set(this.helpMode);
    if (changes.has('when')) this.#trackCondition();
    if (changes.has('spotlight') || changes.has('beacon'))
      this.#stopPositioning();
    this.#reconcile();
    this.#syncPosition();
  }

  #joinHelp(): void {
    if (this.#help && this.#joinedGroup === this.helpGroup) return;
    const requested = this.helpMode;
    this.#help?.leave();
    this.#joinedGroup = this.helpGroup;
    this.#help = joinHelp(
      this.ownerDocument,
      this.helpGroup,
      (enabled, owner) => {
        const changed = this.helpMode !== enabled;
        this.helpMode = enabled;
        this.#helpOwner = owner;
        if (changed) {
          if (enabled)
            this.#announce = this.#localize.message('tooltipGuideMode');
          else if (this.#cause === 'help') this.#close('help');
          this.emit('guide-help-mode', { enabled });
        }
        this.requestUpdate();
      },
    );
    if (requested) this.#help.set(true);
  }

  #trackCondition(): void {
    clearTimeout(this.#idleTimer);
    this.#conditions?.abort();
    this.#conditionCount = this.#conditionShows = 0;
    this.#conditionLast = -Infinity;
    if (!this.when || !this.isConnected) return;
    const signal = (this.#conditions = new AbortController()).signal;
    const doc = this.ownerDocument;
    const eventName = this.when.event;
    if (eventName && /^[\w:-]+$/.test(eventName)) {
      doc.addEventListener(eventName, () => this.signal(eventName), { signal });
    }
    if (typeof this.when.idle === 'number') {
      for (const name of ['pointerdown', 'keydown', 'input']) {
        doc.addEventListener(name, this.#scheduleCondition, {
          signal,
          capture: true,
        });
      }
      this.#scheduleCondition();
    }
  }

  #scheduleCondition = (): void => {
    clearTimeout(this.#idleTimer);
    const condition = this.when;
    if (
      !condition ||
      this.#visible ||
      this.#pending ||
      this.#conditionShows >= numberOr(condition.limit, 1) ||
      (condition.event &&
        this.#conditionCount < numberOr(condition.count, 1, 1))
    )
      return;
    const delay =
      typeof condition.idle === 'number' ? numberOr(condition.idle, 0) : 0;
    const cooldown = Math.max(
      0,
      this.#conditionLast + numberOr(condition.cooldown, 0) - Date.now(),
    );
    const wait = Math.min(2_147_483_647, Math.max(delay, cooldown));
    if (wait)
      this.#idleTimer = setTimeout(() => {
        void this.#request('condition');
      }, wait);
    else void this.#request('condition');
  };

  #data(): readonly WarTooltipGuideStep[] {
    const source =
      Array.isArray(this.steps) && this.steps.length
        ? this.steps
        : this.sequence;
    if (!Array.isArray(source)) return [];
    return (source as readonly WarTooltipGuideStep[]).filter(
      (item) => typeof item?.text === 'string' && item.text.trim(),
    );
  }

  #activeIndex(data = this.#data()): number {
    return Math.min(Math.max(0, data.length - 1), numberOr(this.step, 0));
  }

  #anchor(index = this.#activeIndex()): HTMLElement | undefined {
    const value = this.#data()[index]?.target ?? this.target;
    const assigned = this.renderRoot
      .querySelector<HTMLSlotElement>('slot')
      ?.assignedElements({ flatten: true });
    const anchor = value
      ? resolveTooltipElement(this, value)
      : assigned?.find(
          (element): element is HTMLElement => element instanceof HTMLElement,
        );
    if (!anchor?.isConnected) return undefined;
    for (let node: Node | null = anchor; node; node = composedParent(node)) {
      if (!(node instanceof Element)) continue;
      const style = this.ownerDocument.defaultView?.getComputedStyle(node);
      if (
        node.hasAttribute('hidden') ||
        node.getAttribute('aria-hidden') === 'true' ||
        style?.display === 'none' ||
        style?.visibility === 'hidden' ||
        style?.visibility === 'collapse'
      )
        return undefined;
    }
    return anchor;
  }

  #select(direction: number, start: number): number | undefined {
    const data = this.#data();
    if (!data.length) return 0;
    for (
      let index = start;
      index >= 0 && index < data.length;
      index += direction
    ) {
      if (this.waitForTarget || this.#anchor(index)) return index;
    }
    return undefined;
  }

  #navigate(direction: number): boolean {
    const data = this.#data();
    if (!data.length || !this.#visible) return false;
    const next = this.#select(direction, this.#activeIndex(data) + direction);
    if (next === undefined) {
      if (direction > 0) this.#close('finish');
      return false;
    }
    this.step = next;
    this.#response = false;
    const text = this.#progress(data);
    this.#announce = text;
    this.emit('guide-step', { step: next, total: data.length });
    this.requestUpdate();
    return true;
  }

  #request(cause: Cause): Promise<boolean> {
    const revision = this.#configuration;
    return enqueueGuide(
      this.ownerDocument,
      this.priority,
      () =>
        this.isConnected &&
        revision === this.#configuration &&
        this.#accept(cause),
    );
  }

  #accept(cause: Cause): boolean {
    if (this.#visible || (cause === 'help' && !this.helpMode)) return false;
    const resuming = this.#resume;
    if (
      !resuming &&
      cause === 'condition' &&
      (!this.when || this.#conditionShows >= numberOr(this.when.limit, 1))
    )
      return false;
    const key = typeof this.persistKey === 'string' ? this.persistKey : '';
    if (
      !resuming &&
      ((this.once &&
        (this.#seen || wasSeen(this.ownerDocument, key, this.storage))) ||
        (this.nudge &&
          this.#nudgeShows >=
            numberOr(typeof this.nudge === 'object' ? this.nudge.limit : 1, 1)))
    ) {
      this.#pending = false;
      this.#waitingCause = undefined;
      this.requestUpdate();
      return false;
    }
    const selected = this.#select(1, this.#activeIndex());
    const anchor = selected === undefined ? undefined : this.#anchor(selected);
    if (!anchor) {
      this.#pending = this.waitForTarget;
      this.#waitingCause = this.#pending ? cause : undefined;
      this.requestUpdate();
      return false;
    }
    const text = this.#data()[selected ?? 0]?.text ?? this.content;
    if (
      typeof text !== 'string' ||
      !text.trim() ||
      (!resuming && !takeAllowance(this.ownerDocument, this.cap, this.storage))
    ) {
      this.#pending = false;
      this.#waitingCause = undefined;
      this.requestUpdate();
      return false;
    }
    clearTimeout(this.#fadeTimer);
    this.step = selected ?? 0;
    this.#pending = this.#fading = this.#resume = false;
    this.#waitingCause = undefined;
    this.#cause = cause;
    this.#visible = true;
    this.#response = false;
    if (this.once) {
      this.#seen = true;
      setSeen(this.ownerDocument, key, this.storage, true);
    }
    if (this.nudge && !resuming) this.#nudgeShows++;
    if (cause === 'condition' && !resuming) {
      this.#conditionCount = 0;
      this.#conditionShows++;
      this.#conditionLast = Date.now();
    }
    const focus = activeElement(this.ownerDocument);
    if (focus instanceof HTMLElement) this.#focusOrigin = focus;
    this.#announce = this.#progress(this.#data()) || text;
    this.emit('guide-show', { cause, step: this.step });
    this.requestUpdate();
    if (this.spotlight || cause === 'beacon' || !!this.#data().length) {
      void this.updateComplete.then(() => {
        if (!this.#visible || this.nudge) return;
        if (this.spotlight && anchor.tabIndex >= 0)
          anchor.focus({ preventScroll: true });
        else this.#panel()?.focus({ preventScroll: true });
      });
    }
    return true;
  }

  #close(cause: Cause, keepWaiting = false): void {
    this.#configuration++;
    clearTimeout(this.#fadeTimer);
    this.#fading = false;
    if (!keepWaiting) {
      this.#resume = false;
      this.#pending = false;
      this.#waitingCause = undefined;
    }
    if (!this.#visible) {
      this.requestUpdate();
      return;
    }
    this.#visible = false;
    if (cause === 'dismiss' || cause === 'escape') {
      this.#beaconDismissed = true;
      this.#announce = this.#localize.message('tooltipGuideDismissed');
    }
    const initial = this.#focusOrigin;
    const current = activeElement(this.ownerDocument);
    const ownsFocus =
      current === this.#target || this.#panel()?.contains(current);
    if (ownsFocus && initial?.isConnected && canFocus(initial))
      initial.focus({ preventScroll: true });
    this.#focusOrigin = undefined;
    this.emit('guide-hide', { cause, step: this.step });
    this.requestUpdate();
  }

  #onKey = (event: KeyboardEvent): void => {
    if (!event.defaultPrevented && event.key === 'Escape' && this.#visible) {
      event.preventDefault();
      this.#close('escape');
    }
  };

  #input = (): void => {
    if (!this.nudge || !this.#visible || this.#fading) return;
    const reduce = this.ownerDocument.defaultView?.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (reduce) this.#close('nudge');
    else {
      this.#fading = true;
      this.requestUpdate();
      this.#fadeTimer = setTimeout(() => {
        this.#fading = false;
        this.#close('nudge');
      }, 140);
    }
  };

  #trackTarget = (): void => {
    this.requestUpdate();
  };

  #reconcile(): void {
    const track =
      this.#visible ||
      this.#pending ||
      this.helpMode ||
      (this.beacon && !this.#beaconDismissed);
    if (track && !this.#reconcileObserver) {
      const observer = (this.#reconcileObserver = new MutationObserver(
        this.#trackTarget,
      ));
      const options = {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['id', 'hidden', 'class', 'style', 'aria-hidden'],
      };
      const root = this.getRootNode();
      observer.observe(root, options);
      if (root !== this.ownerDocument)
        observer.observe(this.ownerDocument, options);
    } else if (!track && this.#reconcileObserver) {
      this.#reconcileObserver.disconnect();
      this.#reconcileObserver = undefined;
    }
    const target = this.#anchor();
    if (track && target !== this.#target) {
      this.#anchorListening?.abort();
      this.#anchorListening = undefined;
      this.#target = target;
      if (target) {
        const signal = (this.#anchorListening = new AbortController()).signal;
        const root = target.getRootNode();
        if (root !== this.ownerDocument && root !== this.getRootNode()) {
          const observer = new MutationObserver(this.#trackTarget);
          observer.observe(root, {
            subtree: true,
            childList: true,
            attributes: true,
            attributeFilter: ['hidden', 'style', 'class', 'aria-hidden'],
          });
          signal.addEventListener('abort', () => observer.disconnect(), {
            once: true,
          });
        }
        target.addEventListener('input', this.#input, { signal });
        target.addEventListener(
          'pointerenter',
          (event) => {
            if (this.helpMode && event.pointerType !== 'touch') {
              this.#helpPinned = false;
              void this.#request('help');
            }
          },
          { signal },
        );
        target.addEventListener(
          'pointerleave',
          () => {
            if (this.#cause === 'help' && !this.#helpPinned)
              this.#close('help');
          },
          { signal },
        );
        target.addEventListener(
          'click',
          () => {
            if (this.helpMode) {
              this.#helpPinned = true;
              void this.#request('help');
            }
          },
          { signal },
        );
        target.addEventListener(
          'focusin',
          () => {
            if (this.helpMode) void this.#request('help');
          },
          { signal },
        );
        target.addEventListener(
          'focusout',
          () => {
            if (this.#cause === 'help' && !this.#helpPinned)
              this.#close('help');
          },
          { signal },
        );
      }
    } else if (!track) {
      this.#anchorListening?.abort();
      this.#anchorListening = undefined;
      this.#target = undefined;
    }
    if (!target && this.#visible) {
      this.#pending = this.#resume = this.waitForTarget;
      this.#waitingCause = this.#pending ? 'target' : undefined;
      this.#close('target', this.#pending);
    } else if (target && this.#pending && this.#waitingCause) {
      const cause = this.#waitingCause;
      this.#waitingCause = undefined;
      void this.#request(cause);
    }
  }

  #panel(): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>('[part=panel]');
  }

  #popover(element: HTMLElement | null, open: boolean): void {
    if (
      !element ||
      typeof element.showPopover !== 'function' ||
      !element.isConnected
    )
      return;
    try {
      if (open && !element.matches(':popover-open')) {
        element.setAttribute('popover', 'manual');
        element.showPopover();
      } else if (!open && element.matches(':popover-open')) {
        element.hidePopover();
        element.removeAttribute('popover');
      }
    } catch {
      element.removeAttribute('popover');
    }
  }

  #stopPositioning(): void {
    this.#positionEpoch++;
    this.#untrack?.();
    this.#untrack = undefined;
    this.#positionReference = undefined;
    this.#positionLayer = undefined;
  }

  #syncPosition(): void {
    const panel = this.#panel();
    const beacon = this.renderRoot.querySelector<HTMLElement>('[part=beacon]');
    const spotlight =
      this.renderRoot.querySelector<HTMLElement>('[part=spotlight]');
    const target = this.#target;
    const floating = this.#visible
      ? panel
      : beacon && !beacon.hidden
        ? beacon
        : null;
    this.#popover(
      spotlight,
      !!target && this.#visible && !!this.spotlight && !this.nudge,
    );
    this.#popover(panel, !!target && this.#visible);
    if (!target || !floating) {
      beacon?.removeAttribute('data-positioned');
      panel?.removeAttribute('data-positioned');
      this.#stopPositioning();
      return;
    }
    if (target === this.#positionReference && floating === this.#positionLayer)
      return;
    this.#stopPositioning();
    this.#positionReference = target;
    this.#positionLayer = floating;
    const epoch = this.#positionEpoch;
    const update = () => {
      const position = (layer: HTMLElement, marker: boolean) => {
        void computePosition(target, layer, {
          strategy: 'fixed',
          placement: marker ? 'right-start' : 'top',
          middleware: [offset(marker ? 4 : 9), flip(), shift({ padding: 8 })],
        }).then(
          ({ x, y }) => {
            if (epoch !== this.#positionEpoch) return;
            layer.style.left = `${x}px`;
            layer.style.top = `${y}px`;
            layer.setAttribute('data-positioned', '');
          },
          () => {},
        );
      };
      if (beacon && !beacon.hidden) position(beacon, true);
      if (panel && this.#visible) position(panel, false);
      if (spotlight && this.#visible && this.spotlight)
        this.#paintSpotlight(spotlight, target);
    };
    this.#untrack = autoUpdate(target, floating, update, {
      animationFrame: true,
      layoutShift: true,
    });
  }

  #paintSpotlight(veil: HTMLElement, target: HTMLElement): void {
    const view = this.ownerDocument.defaultView;
    if (!view) return;
    const bounds = target.getBoundingClientRect();
    const width = view.innerWidth;
    const height = view.innerHeight;
    const padding = Math.min(
      80,
      numberOr(
        typeof this.spotlight === 'object' ? this.spotlight.padding : undefined,
        6,
      ),
    );
    const x = Math.max(0, Math.min(width, bounds.left - padding));
    const right = Math.max(x, Math.min(width, bounds.right + padding));
    const y = Math.max(0, Math.min(height, bounds.top - padding));
    const bottom = Math.max(y, Math.min(height, bounds.bottom + padding));
    const regions = [
      [0, 0, width, y],
      [0, bottom, width, height - bottom],
      [0, y, x, bottom - y],
      [right, y, width - right, bottom - y],
    ];
    const layers = veil.querySelectorAll<HTMLElement>('[data-shade]');
    for (const [
      index,
      [left, top, regionWidth, regionHeight],
    ] of regions.entries()) {
      const layer = layers[index];
      if (layer)
        layer.style.cssText = `left:${left}px;top:${top}px;width:${regionWidth}px;height:${regionHeight}px`;
    }
  }

  #progress(data: readonly WarTooltipGuideStep[]): string {
    return data.length
      ? this.#localize.message('tooltipGuideProgress', {
          step: this.#activeIndex(data) + 1,
          total: data.length,
        })
      : '';
  }

  #feedback(helpful: boolean): void {
    if (this.#response || !this.#visible) return;
    this.#response = true;
    this.#announce = this.#localize.message('tooltipGuideFeedback');
    const item = this.#data()[this.#activeIndex()];
    this.emit('guide-feedback', {
      helpful,
      step: this.step,
      id: item?.id ?? '',
    });
    this.requestUpdate();
  }

  override render() {
    const text = (key: string) => this.#localize.message(key);
    const data = this.#data();
    const current = this.#activeIndex(data);
    const beacon = typeof this.beacon === 'object' ? this.beacon : undefined;
    const hideBeacon =
      !this.beacon ||
      this.#beaconDismissed ||
      (this.once &&
        (this.#seen ||
          wasSeen(this.ownerDocument, this.persistKey, this.storage)));
    const link =
      typeof this.learnMore === 'object' && this.learnMore
        ? this.learnMore
        : null;
    const url = helpLink(
      link?.url ?? (typeof this.learnMore === 'string' ? this.learnMore : ''),
      this.ownerDocument,
    );
    const label = link?.label || text('tooltipGuideLearn');
    const clickThrough =
      typeof this.spotlight === 'object' &&
      this.spotlight.clickThrough === true;
    const passive = !!this.nudge;
    return html` <slot @slotchange=${this.#trackTarget}></slot>
      <span data-announce role="status">${this.#announce}</span>
      <div part="banner" ?hidden=${!this.helpMode || !this.#helpOwner}>
        ${text('tooltipGuideMode')}
        <button type="button" @click=${() => this.#help?.set(false)}>
          ${text('tooltipGuideExit')}
        </button>
      </div>
      <button
        type="button"
        part="beacon"
        ?hidden=${hideBeacon}
        ?data-pulse=${beacon?.pulse !== false}
        aria-label=${beacon?.label || text('tooltipGuideBeacon')}
        aria-expanded=${String(this.#visible)}
        aria-controls="guide-panel"
        @click=${() => {
          void this.#request('beacon');
        }}
      ></button>
      <div
        part="spotlight"
        aria-hidden="true"
        ?hidden=${!this.#visible || !this.spotlight || passive}
        ?data-block=${!clickThrough}
      >
        <div data-shade></div>
        <div data-shade></div>
        <div data-shade></div>
        <div data-shade></div>
      </div>
      <section
        part="panel"
        id="guide-panel"
        tabindex="-1"
        ?hidden=${!this.#visible}
        role=${passive ? 'tooltip' : 'dialog'}
        aria-labelledby="guide-heading"
        aria-describedby="guide-content"
        ?data-nudge=${passive}
        ?data-fading=${this.#fading}
      >
        <strong id="guide-heading"
          >${this.guideTitle || text('tooltipGuideTitle')}</strong
        >
        <p id="guide-content">${data[current]?.text ?? this.content}</p>
        ${data.length ? html`<p>${this.#progress(data)}</p>` : nothing}
        ${
          passive
            ? nothing
            : html` <div part="actions">
                ${
                  url
                    ? html`<a
                        href=${url.href}
                        target=${url.external ? '_blank' : nothing}
                        rel=${url.external ? 'noopener noreferrer' : nothing}
                        aria-label=${url.external ? this.#localize.message('tooltipGuideExternal', { label }) : nothing}
                        >${label}${url.external ? html` <span aria-hidden="true">↗</span>` : nothing}</a
                      >`
                    : nothing
                }
                ${
                  this.feedback
                    ? html` <button
                          type="button"
                          ?disabled=${this.#response}
                          @click=${() => this.#feedback(true)}
                        >
                          ${text('tooltipGuideHelpful')}
                        </button>
                        <button
                          type="button"
                          ?disabled=${this.#response}
                          @click=${() => this.#feedback(false)}
                        >
                          ${text('tooltipGuideNotHelpful')}
                        </button>`
                    : nothing
                }
                ${
                  data.length
                    ? html` ${this.steps?.length ? html`<button type="button" ?disabled=${current === 0} @click=${() => this.previous()}>${text('tooltipGuidePrevious')}</button>` : nothing}
                        <button type="button" @click=${() => this.next()}>
                          ${text(current === data.length - 1 ? 'tooltipGuideFinish' : 'tooltipGuideNext')}
                        </button>
                        <button type="button" @click=${() => this.skip()}>
                          ${text('tooltipGuideSkip')}
                        </button>`
                    : html`<button type="button" @click=${() => this.hide()}>
                        ${text('tooltipGuideDismiss')}
                      </button>`
                }
              </div>`
        }
      </section>`;
  }
}

defineWarElement('tooltip-guide', WarTooltipGuide);

declare global {
  interface HTMLElementTagNameMap {
    'war-tooltip-guide': WarTooltipGuide;
  }
}
