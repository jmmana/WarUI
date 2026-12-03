import { css, html, nothing, type PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { clamp, enumOr } from '../../base/variants.js';
import { WarElement } from '../../base/war-element.js';
import { devWarn } from '../../base/dev-warn.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { forcedColors, reducedMotion } from '../../base/styles.js';

export type WarCollapseAnimation =
  'height' | 'fade' | 'slide' | 'scale' | 'none';
export type WarCollapseSource =
  | 'trigger'
  | 'method'
  | 'property'
  | 'hover'
  | 'focus'
  | 'hash'
  | 'outside'
  | 'keyboard'
  | 'reset';
export type WarCollapseAnnounceLevel = 'off' | 'brief' | 'verbose';
export type WarCollapseTextAlternative = 'none' | 'visible' | 'assistive';
export type WarCollapseMotion = 'auto' | 'reduce' | 'full';
export type WarCollapseSize = 'sm' | 'md' | 'lg';
/** One documented key, published for help screens. */
export interface WarCollapseKey {
  key: string;
  action: 'toggle' | 'close' | 'dismiss-tooltip';
  description: string;
}
/** Name, state and position of the disclosure, as exposed to assistive technology. */
export interface WarCollapseItemState {
  name: string;
  expanded: boolean;
  disabled: boolean;
  position: number | null;
  size: number | null;
}
/** A pointer-only action with its non-pointer equivalent. */
export interface WarCollapseAlternative {
  pointer: string;
  key: string;
  description: string;
}
export interface WarCollapseToggleDetail {
  open: boolean;
  previous: boolean;
  source: WarCollapseSource;
}

interface ChangeSnapshot {
  name: string;
  open: boolean;
  disabled: boolean;
  loading: boolean;
  words: number;
}

const KEYMAP: readonly WarCollapseKey[] = Object.freeze([
  { key: 'Enter', action: 'toggle', description: 'Toggle the panel' },
  { key: 'Space', action: 'toggle', description: 'Toggle the panel' },
  { key: 'Escape', action: 'dismiss-tooltip', description: 'Dismiss details' },
  { key: 'Escape', action: 'close', description: 'Close the open panel' },
]);

/**
 * Disclosure panel with a native trigger and optional animated content.
 * @tag war-collapse
 * @slot - Panel content.
 * @slot loading - Placeholder while the panel content is loading.
 * @csspart trigger - Native disclosure button.
 * @csspart panel - Controlled panel.
 * @csspart content - Inner content container.
 * @csspart tooltip - Hover and focus details.
 * @csspart description - Visually hidden description linked to the trigger.
 * @csspart alternative - Text alternative of the panel state.
 * @csspart live - Single polite live region.
 * @attr {string} announce-level - `off | brief | verbose`; how much is announced.
 * @attr {string} text-alternative - `none | visible | assistive`.
 * @attr {string} motion - `auto | reduce | full`; auto follows the system preference.
 * @attr {string} size - `sm | md | lg`.
 * @attr {boolean} touch-targets - Guarantee a 44px minimum trigger size.
 * @attr {boolean} key-help - Add the key map to the trigger description.
 * @attr {string} tooltip - Details shown on hover and focus.
 * @attr {boolean} show-on-focus - Show the tooltip on keyboard focus. Defaults to true.
 * @attr {number} item-position - 1-based position inside a set.
 * @attr {number} item-count - Size of the set.
 * @fires {CustomEvent<{ open: boolean; previous: boolean; source: 'trigger' | 'method' | 'property' | 'hover' | 'focus' | 'hash' | 'outside' | 'keyboard' | 'reset' }>} war-before-toggle - Cancelable user or method request.
 * @fires {CustomEvent<{ open: boolean; previous: boolean; source: 'trigger' | 'method' | 'property' | 'hover' | 'focus' | 'hash' | 'outside' | 'keyboard' | 'reset' }>} war-toggle-request - State request in controlled mode.
 * @fires {CustomEvent<{ open: boolean; previous: boolean; source: 'trigger' | 'method' | 'property' | 'hover' | 'focus' | 'hash' | 'outside' | 'keyboard' | 'reset' }>} war-toggle - Completed change following motion.
 * @fires {CustomEvent<{ key: string, action: string }>} war-key - A documented key was handled.
 * @fires {CustomEvent<{ summary: string }>} war-change-summary - A change summary was produced.
 */
export class WarCollapse extends WarElement {
  static override properties = {
    open: { type: Boolean, reflect: true },
    defaultOpen: { type: Boolean, attribute: 'default-open' },
    controlled: { type: Boolean },
    disabled: { type: Boolean, reflect: true },
    duration: { type: Number },
    easing: { type: String },
    animation: { type: String },
    lazy: { type: Boolean },
    keepMounted: {
      attribute: 'keep-mounted',
      converter: (value: string | null) => value !== 'false',
    },
    loading: { type: Boolean },
    label: { type: String },
    trigger: { type: String },
    enterDelay: { type: Number, attribute: 'enter-delay' },
    leaveDelay: { type: Number, attribute: 'leave-delay' },
    openOnFocus: { type: Boolean, attribute: 'open-on-focus' },
    openOnHash: { type: Boolean, attribute: 'open-on-hash' },
    closeOnOutside: { type: Boolean, attribute: 'close-on-outside' },
    autoHeight: { type: Boolean, attribute: 'auto-height' },
    announceLevel: { type: String, attribute: 'announce-level' },
    textAlternative: { type: String, attribute: 'text-alternative' },
    motion: { type: String },
    size: { type: String, reflect: true },
    touchTargets: { type: Boolean, attribute: 'touch-targets', reflect: true },
    keyHelp: { type: Boolean, attribute: 'key-help' },
    tooltip: { type: String },
    showOnFocus: {
      attribute: 'show-on-focus',
      converter: (value: string | null) => value !== 'false',
    },
    itemPosition: { type: Number, attribute: 'item-position' },
    itemCount: { type: Number, attribute: 'item-count' },
    accessibleLabel: { type: String, attribute: 'aria-label' },
    labelledby: { type: String },
    liveText: { state: true },
    tooltipVisible: { state: true },
    revealed: { state: true },
    mounted: { state: true },
  };

  static override styles = [
    WarElement.styles,
    forcedColors,
    reducedMotion,
    css`
      :host {
        display: block;
      }
      :host([hidden]),
      [hidden] {
        display: none;
      }
      .visually-hidden {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      button {
        --war-collapse-min-size: 2.75rem;
        inline-size: 100%;
        border: var(--war-border-width, 1px) solid var(--war-color-border);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
        color: inherit;
        font: inherit;
        text-align: start;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--war-space-sm, 0.5rem);
        min-block-size: var(--war-collapse-min-size);
        padding-inline: var(--war-space-md, 0.75rem);
      }
      :host([size='sm']) button {
        --war-collapse-min-size: 2rem;
      }
      :host([size='lg']) button {
        --war-collapse-min-size: 3.25rem;
      }
      :host([touch-targets]) button,
      :host([touch-targets][size='sm']) button {
        --war-collapse-min-size: max(2.75rem, 44px);
      }
      @media (pointer: coarse) {
        button {
          --war-collapse-min-size: max(2.75rem, 44px);
        }
      }
      button:focus-visible {
        outline: var(--war-focus-ring-width, 2px) solid
          var(--war-color-focus, Highlight);
        outline-offset: 2px;
      }
      [part='tooltip'],
      [part='alternative'] {
        padding: var(--war-space-sm, 0.5rem);
        border: var(--war-border-width, 1px) solid var(--war-color-border);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
        overflow-wrap: anywhere;
        max-inline-size: 100%;
      }
      [part='tooltip'] {
        display: block;
        margin-block-start: var(--war-space-xs, 0.25rem);
      }
      [part='alternative'] {
        display: block;
        margin-block-start: var(--war-space-xs, 0.25rem);
      }
      [part='panel'] {
        border-inline-start: var(--war-border-width, 1px) solid transparent;
      }
      button:disabled {
        cursor: default;
      }
      [part='content'] {
        display: flow-root;
        padding: var(--war-space-md, 0.75rem);
        overflow-wrap: anywhere;
      }
      @media (forced-colors: active) {
        button {
          border-color: ButtonText;
        }
        button:focus-visible {
          outline: 2px solid Highlight;
        }
        button:disabled {
          color: GrayText;
          border-color: GrayText;
        }
        [part='panel'],
        [part='tooltip'],
        [part='alternative'] {
          border-color: CanvasText;
        }
        [part='panel'] {
          border-inline-start-color: CanvasText;
        }
      }
    `,
  ];

  /** Expanded state. Set it explicitly for host-owned state. */
  declare open: boolean | undefined;
  /** Starting state when open has no explicit value. */
  declare defaultOpen: boolean;
  /** Emit requests without mutating open until the host commits the change. */
  declare controlled: boolean;
  /** Disable activation by user or method. */
  declare disabled: boolean;
  /** Motion duration in milliseconds. */
  declare duration: number;
  /** A CSS timing function supported by the browser. */
  declare easing: string;
  /** Motion preset. */
  declare animation: 'height' | 'fade' | 'slide' | 'scale' | 'none';
  /** Wait until the first opening before composing content. */
  declare lazy: boolean;
  /** Keep content composed after closing. Defaults to true. */
  declare keepMounted: boolean;
  /** Present the loading placeholder while open. */
  declare loading: boolean;
  /** Accessible trigger label. */
  declare label: string;
  /** Activate additionally on mouse hover when set to hover. */
  declare trigger: 'click' | 'hover';
  declare enterDelay: number;
  declare leaveDelay: number;
  declare openOnFocus: boolean;
  declare openOnHash: boolean;
  declare closeOnOutside: boolean;
  /** Recalculate the endpoint if content changes during height animation. */
  declare autoHeight: boolean;
  /** `off | brief | verbose`: how much of each change is announced. */
  declare announceLevel: 'off' | 'brief' | 'verbose';
  /** Expose the text form of the panel: `none | visible | assistive`. */
  declare textAlternative: 'none' | 'visible' | 'assistive';
  /** `auto` follows the system preference; `reduce` and `full` override it. */
  declare motion: 'auto' | 'reduce' | 'full';
  declare size: 'sm' | 'md' | 'lg';
  /** Guarantee a 44px minimum trigger size. */
  declare touchTargets: boolean;
  /** Add the key map to the trigger description. */
  declare keyHelp: boolean;
  /** Details shown on hover and focus. */
  declare tooltip: string;
  /** Show the tooltip when the trigger gains keyboard focus. */
  declare showOnFocus: boolean;
  /** 1-based position in a set (0 = none); exposes aria-posinset on the host. */
  declare itemPosition: number;
  declare itemCount: number;
  /** Accessible name from the aria-label attribute. */
  declare accessibleLabel: string;
  /** Id of an element, in the same tree as the host, that names the trigger. */
  declare labelledby: string;
  declare private liveText: string;
  declare private tooltipVisible: boolean;
  declare private revealed: boolean;
  declare private mounted: boolean;
  private source: WarCollapseSource = 'property';
  private running?: Animation;
  private hoverTimer?: ReturnType<typeof setTimeout>;
  private resizeObserver?: ResizeObserver;
  private transition?: Promise<boolean>;
  private beforeHeight = 0;
  private outsidePointer?: number;
  private readonly i18n = new LocalizeController(this);
  private pending = new Map<string, string>();
  private flushTimer?: ReturnType<typeof setTimeout>;
  private tooltipTimers: Partial<
    Record<'hover' | 'tooltip', ReturnType<typeof setTimeout>>
  > = {};
  private tooltipDismissed = false;
  private tooltipHovered = false;
  private positioned = false;
  private warned = false;
  private baseline?: ChangeSnapshot;
  private summary = '';
  private textObserver?: MutationObserver;
  private tipState = { hover: false, tooltip: false, focus: false };

  constructor() {
    super();
    this.defaultOpen = false;
    this.controlled = false;
    this.disabled = false;
    this.duration = 200;
    this.easing = 'ease';
    this.animation = 'height';
    this.lazy = false;
    this.keepMounted = true;
    this.loading = false;
    this.label = '';
    this.trigger = 'click';
    this.enterDelay = 100;
    this.leaveDelay = 150;
    this.openOnFocus = false;
    this.openOnHash = false;
    this.closeOnOutside = false;
    this.autoHeight = true;
    this.announceLevel = 'brief';
    this.textAlternative = 'none';
    this.motion = 'auto';
    this.size = 'md';
    this.touchTargets = false;
    this.keyHelp = false;
    this.tooltip = '';
    this.showOnFocus = true;
    this.accessibleLabel = '';
    this.itemPosition = 0;
    this.itemCount = 0;
    this.labelledby = '';
    this.liveText = '';
    this.tooltipVisible = false;
    this.revealed = false;
    this.mounted = false;
  }

  /** Every key the component handles, for help screens. */
  static readonly keymap: readonly WarCollapseKey[] = KEYMAP;

  /** Native trigger, useful to host keyboard and focus adapters. */
  get triggerButton(): HTMLButtonElement | null {
    return this.shadowRoot?.querySelector('button') ?? null;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const view = this.ownerDocument.defaultView;
    this.addEventListener('pointerenter', this.onPointerEnter);
    this.addEventListener('pointerleave', this.onPointerLeave);
    this.addEventListener('focusin', this.onFocus);
    this.addEventListener('keydown', this.onKeydown);
    const Observer = view?.MutationObserver;
    if (Observer) {
      this.textObserver = new Observer(() => {
        if (this.textAlternative !== 'none') this.requestUpdate();
      });
      this.textObserver.observe(this, {
        childList: true,
        characterData: true,
        subtree: true,
      });
    }
    view?.addEventListener('hashchange', this.onHash);
    this.ownerDocument.addEventListener('pointerdown', this.onPointerDown);
    this.ownerDocument.addEventListener('pointerup', this.onPointerUp);
    this.disposables.add(() => {
      this.removeEventListener('pointerenter', this.onPointerEnter);
      this.removeEventListener('pointerleave', this.onPointerLeave);
      this.removeEventListener('focusin', this.onFocus);
      this.removeEventListener('keydown', this.onKeydown);
      this.textObserver?.disconnect();
      clearTimeout(this.flushTimer);
      clearTimeout(this.tooltipTimers.hover);
      clearTimeout(this.tooltipTimers.tooltip);
      this.pending.clear();
      view?.removeEventListener('hashchange', this.onHash);
      this.ownerDocument.removeEventListener('pointerdown', this.onPointerDown);
      this.ownerDocument.removeEventListener('pointerup', this.onPointerUp);
      clearTimeout(this.hoverTimer);
      this.outsidePointer = undefined;
      this.resizeObserver?.disconnect();
      this.running?.cancel();
      this.running = undefined;
      this.revealed = this.open === true;
    });
    queueMicrotask(this.onHash);
  }

  /** Move focus to the trigger, the one stop of the disclosure. */
  override focus(options?: FocusOptions): void {
    const trigger = this.triggerButton;
    if (trigger) trigger.focus(options);
    else super.focus(options);
  }

  /** Name, state and position of the disclosure. */
  getItemState(): WarCollapseItemState {
    const position = this.itemPosition;
    const size = this.itemCount;
    const valid =
      Number.isInteger(position) &&
      Number.isInteger(size) &&
      (position) >= 1 &&
      (position) <= (size);
    return {
      name: this.displayName,
      expanded: this.open === true,
      disabled: this.disabled === true,
      position: valid ? (position) : null,
      size: valid ? (size) : null,
    };
  }

  /** Pointer-only actions that are enabled, with the key that does the same. */
  get keyboardAlternatives(): readonly WarCollapseAlternative[] {
    const list: WarCollapseAlternative[] = [
      {
        pointer: 'click',
        key: 'Enter / Space',
        description: this.i18n.message('collapseAltClick'),
      },
    ];
    if (this.trigger === 'hover')
      list.push({
        pointer: 'hover',
        key: 'Enter / Space',
        description: this.i18n.message('collapseAltHover'),
      });
    if (this.closeOnOutside === true)
      list.push({
        pointer: 'outside click',
        key: 'Escape',
        description: this.i18n.message('collapseAltOutside'),
      });
    if (this.tooltip.trim())
      list.push({
        pointer: 'tooltip hover',
        key: 'Tab',
        description: this.i18n.message('collapseAltTooltip'),
      });
    return list;
  }

  /** The last summary produced by describeChanges(). */
  get changeSummary(): string {
    return this.summary;
  }

  /** The panel as text: name, state, position and content. */
  describe(): string {
    const text = this.contentText;
    const content = text
      ? this.i18n.message('collapseContent', {
          text: text.length > 300 ? `${text.slice(0, 300)}…` : text,
        })
      : this.i18n.message('collapseEmpty');
    return `${this.summaryText}. ${content}`;
  }

  /** Summarise what changed since the previous call and announce it. */
  describeChanges(): string {
    const now = this.snapshot();
    const before = this.baseline ?? now;
    this.baseline = now;
    const parts: string[] = [];
    const t = (key: string, values?: Record<string, string | number>) =>
      this.i18n.message(key, values);
    if (now.name !== before.name)
      parts.push(t('collapseRenamed', { name: now.name }));
    if (now.open !== before.open)
      parts.push(
        t('collapseNowState', {
          state: t(now.open ? 'collapseStateOpen' : 'collapseStateClosed'),
        }),
      );
    if (now.disabled !== before.disabled)
      parts.push(t(now.disabled ? 'collapseDisabled' : 'collapseEnabled'));
    if (now.loading !== before.loading)
      parts.push(
        t(now.loading ? 'collapseLoadingStarted' : 'collapseLoadingFinished'),
      );
    if (now.words !== before.words)
      parts.push(
        t(
          now.words > before.words ? 'collapseMoreWords' : 'collapseFewerWords',
          {
            n: Math.abs(now.words - before.words),
          },
        ),
      );
    this.summary = parts.length
      ? `${now.name}: ${parts.join('; ')}`
      : t('collapseNoChanges');
    this.requestUpdate();
    this.emit('change-summary', { summary: this.summary });
    this.announce(this.summary, 'summary');
    return this.summary;
  }

  /** Queue a message for the single polite live region; bursts are grouped. */
  announce(message: string, key = message): void {
    if (this.announceLevel === 'off' || !message) return;
    this.pending.set(key, message);
    clearTimeout(this.flushTimer);
    this.flushTimer = setTimeout(this.flush, 120);
  }

  private readonly flush = (): void => {
    this.liveText = [...this.pending.values()].join('. ');
    this.pending.clear();
  };

  private get contentText(): string {
    return (this.textContent ?? '').replace(/\s+/g, ' ').trim();
  }

  private get triggerName(): string {
    const label = typeof this.label === 'string' ? this.label.trim() : '';
    if (label) return label;
    const own = this.accessibleLabel?.trim();
    if (own) return own;
    const root = this.getRootNode() as Document | ShadowRoot;
    return (this.labelledby ?? '')
      .split(/\s+/)
      .map((id) => (id ? root.getElementById?.(id)?.textContent?.trim() : ''))
      .filter(Boolean)
      .join(' ');
  }

  private get displayName(): string {
    return this.triggerName || this.i18n.message('collapseDetails');
  }

  private get stateText(): string {
    return this.i18n.message(
      this.open === true ? 'collapseStateOpen' : 'collapseStateClosed',
    );
  }

  private get summaryText(): string {
    const { position, size } = this.getItemState();
    let text = `${this.displayName}, ${this.stateText}`;
    if (position !== null)
      text += `, ${this.i18n.message('collapsePosition', { position, size: size as number })}`;
    return text;
  }

  private snapshot(): ChangeSnapshot {
    const text = this.contentText;
    return {
      name: this.displayName,
      open: this.open === true,
      disabled: this.disabled === true,
      loading: this.loading === true,
      words: text ? text.split(' ').length : 0,
    };
  }

  /** Request a change. Resolve true once the committed change finishes. */
  toggle(open = this.open !== true): Promise<boolean> {
    return this.request(open, 'method');
  }

  /** Restore the starting state. */
  reset(): Promise<boolean> {
    return this.request(this.defaultOpen === true, 'reset');
  }

  private async request(
    open: boolean,
    source: WarCollapseSource,
  ): Promise<boolean> {
    const previous = this.open === true;
    if (
      this.disabled === true ||
      typeof open !== 'boolean' ||
      open === previous
    )
      return false;
    const detail: WarCollapseToggleDetail = { open, previous, source };
    if (!this.emit('before-toggle', detail, { cancelable: true })) return false;
    this.source = source;
    if (this.controlled === true) {
      this.emit('toggle-request', detail);
      if (this.open !== open) {
        this.source = 'property';
        return false;
      }
    } else {
      this.open = open;
    }
    if (!this.isConnected) return true;
    await this.updateComplete;
    return this.open === open && ((await this.transition) ?? true);
  }

  private readonly onKeydown = (event: KeyboardEvent): void => {
    if (
      event.isComposing ||
      event.defaultPrevented ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey
    )
      return;
    const onTrigger = event.composedPath()[0] === this.triggerButton;
    if (onTrigger && (event.key === 'Enter' || event.key === ' ')) {
      // A held key must not flicker the panel.
      if (event.repeat) event.preventDefault();
      else
        this.emit('key', {
          key: event.key === ' ' ? 'Space' : event.key,
          action: 'toggle',
        });
      return;
    }
    if (event.key !== 'Escape') return;
    if (this.tooltipVisible) {
      this.tooltipDismissed = true;
      this.syncTooltip();
      this.emit('key', { key: 'Escape', action: 'dismiss-tooltip' });
      event.stopPropagation();
    } else if (this.open === true && this.disabled !== true) {
      this.emit('key', { key: 'Escape', action: 'close' });
      event.stopPropagation();
      void this.request(false, 'keyboard');
    }
  };

  private syncTooltip(): void {
    const { hover, tooltip, focus } = this.tipState;
    if (!hover && !tooltip && !focus) this.tooltipDismissed = false;
    this.tooltipVisible =
      (hover || tooltip || focus) &&
      !this.tooltipDismissed &&
      this.tooltip.trim() !== '';
  }

  private tipEnter(part: 'hover' | 'tooltip', event?: PointerEvent): void {
    if (event?.pointerType === 'touch') return;
    clearTimeout(this.tooltipTimers.hover);
    clearTimeout(this.tooltipTimers.tooltip);
    this.tipState[part] = true;
    if (part === 'tooltip') this.tipState.hover = false;
    this.syncTooltip();
  }

  private tipLeave(part: 'hover' | 'tooltip'): void {
    clearTimeout(this.tooltipTimers[part]);
    // A short grace period lets the pointer travel onto the tooltip.
    this.tooltipTimers[part] = setTimeout(() => {
      this.tipState[part] = false;
      this.syncTooltip();
    }, 150);
  }

  private readonly onTriggerFocus = (): void => {
    this.tipState.focus = this.showOnFocus !== false;
    this.syncTooltip();
  };

  private readonly onTriggerBlur = (): void => {
    this.tipState.focus = false;
    this.syncTooltip();
  };

  private syncItem(): void {
    const { position, size } = this.getItemState();
    if (position !== null && size !== null) {
      if (!this.hasAttribute('role') || this.positioned) {
        this.setAttribute('role', 'listitem');
        this.positioned = true;
      }
      this.setAttribute('aria-posinset', String(position));
      this.setAttribute('aria-setsize', String(size));
    } else if (this.positioned) {
      this.removeAttribute('role');
      this.removeAttribute('aria-posinset');
      this.removeAttribute('aria-setsize');
      this.positioned = false;
    }
  }

  private readonly onTrigger = (): void => {
    void this.request(this.open !== true, 'trigger');
  };

  private readonly onPointerEnter = (event: PointerEvent): void => {
    clearTimeout(this.hoverTimer);
    if (this.trigger === 'hover' && event.pointerType === 'mouse') {
      this.hoverTimer = setTimeout(
        () => {
          void this.request(true, 'hover');
        },
        clamp(this.enterDelay, 0, 3000, 100),
      );
    }
  };

  private readonly onPointerLeave = (event: PointerEvent): void => {
    clearTimeout(this.hoverTimer);
    if (
      this.trigger === 'hover' &&
      event.pointerType === 'mouse' &&
      !this.matches(':focus-within')
    ) {
      this.hoverTimer = setTimeout(
        () => {
          void this.request(false, 'hover');
        },
        clamp(this.leaveDelay, 0, 3000, 150),
      );
    }
  };

  private readonly onFocus = (): void => {
    if (this.openOnFocus === true) void this.request(true, 'focus');
  };

  private readonly onHash = (): void => {
    if (!this.isConnected || this.openOnHash !== true) return;
    const hash = this.ownerDocument.defaultView?.location.hash.slice(1);
    if (!hash) return;
    let id: string;
    try {
      id = decodeURIComponent(hash);
    } catch {
      return;
    }
    const target = this.ownerDocument.getElementById(id);
    if (id === this.id || (target && this.contains(target)))
      void this.request(true, 'hash');
  };

  private readonly onPointerDown = (event: PointerEvent): void => {
    this.outsidePointer =
      this.closeOnOutside === true && !event.composedPath().includes(this)
        ? event.pointerId
        : undefined;
  };

  private readonly onPointerUp = (event: PointerEvent): void => {
    if (
      this.outsidePointer !== undefined &&
      this.outsidePointer === event.pointerId &&
      !event.composedPath().includes(this)
    ) {
      void this.request(false, 'outside');
    }
    this.outsidePointer = undefined;
  };

  private get animationDuration(): number {
    const reduce =
      this.motion === 'reduce' ||
      (this.motion !== 'full' &&
        this.ownerDocument.defaultView?.matchMedia?.(
          '(prefers-reduced-motion: reduce)',
        ).matches);
    return reduce || this.animation === 'none'
      ? 0
      : clamp(this.duration, 0, 5000, 200);
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (!this.hasUpdated && this.open === undefined)
      this.open = this.defaultOpen === true;
    else if (typeof this.open !== 'boolean')
      this.open = changed.get('open') === true;
    this.animation = enumOr(
      this.animation,
      ['height', 'fade', 'slide', 'scale', 'none'] as const,
      'height',
    );
    this.trigger = enumOr(this.trigger, ['click', 'hover'] as const, 'click');
    this.announceLevel = enumOr(
      this.announceLevel,
      ['off', 'brief', 'verbose'] as const,
      'brief',
    );
    this.textAlternative = enumOr(
      this.textAlternative,
      ['none', 'visible', 'assistive'] as const,
      'none',
    );
    this.motion = enumOr(
      this.motion,
      ['auto', 'reduce', 'full'] as const,
      'auto',
    );
    this.size = enumOr(this.size, ['sm', 'md', 'lg'] as const, 'md');
    if (typeof this.tooltip !== 'string') this.tooltip = '';
    if (!this.warned && !this.triggerName && typeof this.label === 'string') {
      this.warned = true;
      devWarn(
        'war-collapse',
        'provide a label, aria-label or labelledby so the trigger has an accessible name.',
      );
    }
    if (!this.hasUpdated || changed.has('open')) {
      const panel = this.renderRoot.querySelector<HTMLElement>('[part=panel]');
      this.beforeHeight = panel?.getBoundingClientRect().height ?? 0;
      this.revealed =
        this.open ||
        !!(this.hasUpdated && this.animationDuration && panel?.animate);
      this.mounted =
        this.open || (this.keepMounted && (this.mounted || !this.lazy));
      const active = this.shadowRoot?.activeElement;
      const pageActive = this.ownerDocument.activeElement;
      if (
        !this.open &&
        (panel?.contains(active ?? null) ||
          (pageActive && this.contains(pageActive)))
      ) {
        this.triggerButton?.focus();
      }
    }
  }

  protected override firstUpdated(): void {
    this.baseline = this.snapshot();
  }

  protected override updated(changed: PropertyValues<this>): void {
    this.syncItem();
    if (changed.has('tooltip')) this.syncTooltip();
    if (changed.has('loading') && changed.get('loading') !== undefined) {
      if (this.announceLevel === 'verbose')
        this.announce(
          this.i18n.message(
            this.loading ? 'loading' : 'collapseLoadingFinished',
          ),
          'loading',
        );
    }
    const previous = changed.get('open');
    if (typeof previous !== 'boolean' || previous === this.open) return;
    const detail: WarCollapseToggleDetail = {
      open: this.open === true,
      previous,
      source: this.source,
    };
    this.source = 'property';
    this.announceState(detail.open);
    this.transition = this.runMotion(detail);
  }

  private announceState(open: boolean): void {
    if (this.announceLevel === 'off') return;
    const t = (key: string, values?: Record<string, string | number>) =>
      this.i18n.message(key, values);
    let message = t(open ? 'collapseExpanded' : 'collapseCollapsed', {
      name: this.displayName,
    });
    if (this.announceLevel === 'verbose') {
      const { position, size } = this.getItemState();
      if (position !== null)
        message += `. ${t('collapsePosition', { position, size: size as number })}`;
      if (open) message += `. ${t('collapseCloseHint')}`;
    }
    this.announce(message, 'state');
  }

  private async runMotion(detail: WarCollapseToggleDetail): Promise<boolean> {
    this.resizeObserver?.disconnect();
    this.running?.cancel();
    this.running = undefined;
    const duration = this.animationDuration;
    const panel = this.renderRoot.querySelector<HTMLElement>('[part=panel]');
    const content =
      this.renderRoot.querySelector<HTMLElement>('[part=content]');
    if (panel && content && panel.animate && duration) {
      const from = this.beforeHeight;
      const to = detail.open ? content.getBoundingClientRect().height : 0;
      const keyframes = this.keyframes(from, to, detail.open);
      let effect: Animation;
      try {
        effect = panel.animate(keyframes, { duration, easing: this.easing });
      } catch {
        effect = panel.animate(keyframes, { duration, easing: 'ease' });
      }
      this.running = effect;
      if (detail.open && this.autoHeight && this.animation === 'height') {
        const Observer = this.ownerDocument.defaultView?.ResizeObserver;
        if (Observer) {
          this.resizeObserver = new Observer(() => {
            if (
              this.running === effect &&
              effect.effect instanceof KeyframeEffect
            ) {
              effect.effect.setKeyframes(
                this.keyframes(
                  from,
                  content.getBoundingClientRect().height,
                  true,
                ),
              );
            }
          });
          this.resizeObserver.observe(content);
        }
      }
      try {
        await effect.finished;
      } catch {
        return false;
      }
      if (this.running !== effect) return false;
      this.resizeObserver?.disconnect();
      this.running = undefined;
    }
    if (this.open !== detail.open) return false;
    this.revealed = detail.open;
    if (!detail.open && !this.keepMounted) this.mounted = false;
    await this.updateComplete;
    if (!this.isConnected || this.open !== detail.open) return false;
    this.emit('toggle', detail);
    return true;
  }

  private keyframes(from: number, to: number, open: boolean): Keyframe[] {
    const enter = open ? 0 : 1;
    const exit = open ? 1 : 0;
    const geometry = [
      { height: `${from}px`, overflow: 'clip' },
      { height: `${to}px`, overflow: 'clip' },
    ];
    if (this.animation === 'height') return geometry;
    const transform =
      this.animation === 'slide'
        ? 'translateY(-0.5rem)'
        : this.animation === 'scale'
          ? 'scale(0.97)'
          : 'none';
    return [
      { ...geometry[0], opacity: enter, transform: open ? transform : 'none' },
      { ...geometry[1], opacity: exit, transform: open ? 'none' : transform },
    ];
  }

  protected override render() {
    const describedBy = [
      'description',
      this.tooltip.trim() ? 'tooltip' : '',
      this.textAlternative !== 'none' ? 'alternative' : '',
    ]
      .filter(Boolean)
      .join(' ');
    return html`
      <button
        id="trigger"
        type="button"
        part="trigger base"
        data-state=${this.open === true ? 'open' : 'closed'}
        aria-expanded=${String(this.open === true)}
        aria-controls="panel"
        aria-describedby=${describedBy}
        ?disabled=${this.disabled === true}
        @click=${this.onTrigger}
        @pointerenter=${(event: PointerEvent) => this.tipEnter('hover', event)}
        @pointerleave=${() => this.tipLeave('hover')}
        @focus=${this.onTriggerFocus}
        @blur=${this.onTriggerBlur}
      >
        ${this.displayName}
        <span aria-hidden="true">${this.open ? '−' : '+'}</span>
      </button>
      <span id="description" part="description" class="visually-hidden"
        >${this.summaryText}${
          this.keyHelp ? `. ${this.i18n.message('collapseKeyHelp')}` : ''
        }</span
      >
      ${
        this.tooltip.trim()
          ? html`<span
              id="tooltip"
              part="tooltip"
              role="tooltip"
              ?hidden=${!this.tooltipVisible}
              @pointerenter=${(event: PointerEvent) =>
                this.tipEnter('tooltip', event)}
              @pointerleave=${() => this.tipLeave('tooltip')}
              >${this.tooltip}</span
            >`
          : nothing
      }
      ${
        this.textAlternative !== 'none'
          ? html`<div
              id="alternative"
              part="alternative"
              class=${this.textAlternative === 'assistive' ? 'visually-hidden' : ''}
            >
              ${this.describe()}
            </div>`
          : nothing
      }
      <div
        id="panel"
        part="panel"
        role="region"
        aria-labelledby="trigger"
        ?hidden=${!this.revealed}
        ?inert=${this.open !== true}
        aria-busy=${String(this.loading === true)}
      >
        ${
          this.mounted || this.revealed
            ? html`<div part="content">
                ${this.loading ? html`<div role="status"><slot name="loading">${this.i18n.message('loading')}…</slot></div>` : html`<slot></slot>`}
              </div>`
            : nothing
        }
      </div>
      <div
        part="live"
        class="visually-hidden"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        ${this.liveText}
      </div>
    `;
  }
}

defineWarElement('collapse', WarCollapse);
declare global {
  interface HTMLElementTagNameMap {
    'war-collapse': WarCollapse;
  }
  interface HTMLElementEventMap {
    'war-before-toggle': CustomEvent<WarCollapseToggleDetail>;
    'war-toggle-request': CustomEvent<WarCollapseToggleDetail>;
    'war-toggle': CustomEvent<WarCollapseToggleDetail>;
    'war-key': CustomEvent<{ key: string; action: string }>;
    'war-change-summary': CustomEvent<{ summary: string }>;
  }
}
