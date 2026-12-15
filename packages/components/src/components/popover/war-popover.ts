import {
  arrow,
  autoUpdate,
  computePosition,
  flip,
  hide,
  offset,
  shift,
  size,
  type Placement,
  type VirtualElement,
} from '@floating-ui/dom';
import { html, nothing, type CSSResultGroup, type PropertyValues } from 'lit';
import { cssomStyle } from '../../base/cssom-style.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { lockScroll } from '../../controllers/overlay/scroll-lock.js';
import { stackFor } from '../../controllers/overlay/stack.js';
import {
  popoverFormatters,
  pseudo,
  sanitizeHtml,
  type WarPopoverFormatters,
} from './popover-format.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { popoverStyles } from './popover-styles.js';
import {
  popoverAdapters,
  type PopoverAdapter,
  type PopoverAdapterName,
  type WarPopoverAdapter,
  type WarPopoverAdapterName,
} from './popover-adapters.js';
import {
  createPopoverTheme,
  parsePopoverBrand,
  popoverPaletteTokens,
  resolvePopoverPalette,
  type PopoverPaletteReport,
} from './popover-theme.js';
import type { ContrastCheck } from '@warlockcode/warui-themes';
import { en as popoverEnglish } from '@warlockcode/warui-core/i18n/messages/popover';
import { registerMessages } from '../../base/messages.js';

registerMessages('popover', 'en', popoverEnglish);

export type WarPopoverPlacement = Placement;
export type WarPopoverReason =
  | 'api'
  | 'click'
  | 'hover'
  | 'focus'
  | 'longpress'
  | 'contextmenu'
  | 'selection'
  | 'keyboard'
  | 'load'
  | 'escape'
  | 'outside'
  | 'blur'
  | 'scroll'
  | 'close-button'
  | 'action'
  | 'select'
  | 'confirm'
  | 'cancel'
  | 'timeout'
  | 'group'
  | 'swipe';
export type WarPopoverVariant =
  | 'default'
  | 'tooltip'
  | 'hovercard'
  | 'confirm'
  | 'menu'
  | 'help'
  | 'notice'
  | 'validation';
export type WarPopoverPattern = 'none' | 'menu' | 'listbox';
export type WarPopoverPicker = 'none' | 'color' | 'date' | 'number';
export type WarPopoverSize = 'sm' | 'md' | 'lg';
export type WarPopoverElevation = 'default' | 'flat' | 'raised' | 'outline';
export type WarPopoverSeverity =
  'none' | 'info' | 'success' | 'warning' | 'danger';
export type WarPopoverShape =
  'rounded' | 'square' | 'pill' | 'bubble' | 'ticket';
export type WarPopoverTheme = 'auto' | 'light' | 'dark' | 'high-contrast';
export type WarPopoverMotion = 'auto' | 'reduce' | 'full';
export type WarPopoverAnnounce = 'off' | 'polite' | 'assertive';
export type WarPopoverDock =
  'none' | 'top-start' | 'top-end' | 'bottom-start' | 'bottom-end';

export interface WarPopoverPoint {
  x: number;
  y: number;
}
export interface WarPopoverRect extends WarPopoverPoint {
  width: number;
  height: number;
}
export interface WarPopoverItem {
  id: string;
  label: string;
  disabled?: boolean;
}
export interface WarPopoverAction {
  id: string;
  label: string;
  severity?: 'primary' | 'danger';
  /** Keep the popover open after the action. */
  keepOpen?: boolean;
  run?: () => unknown;
}
export interface WarPopoverStep {
  anchor: string | Element;
  heading?: string;
  content: string;
}
export interface WarPopoverOpenChangeDetail {
  open: boolean;
  reason: WarPopoverReason;
}
export interface WarPopoverState {
  open: boolean;
  placement: string;
  loading: boolean;
  error: string;
  step: number;
  pinned: boolean;
}
export interface WarPopoverStats {
  opens: number;
  closes: number;
  openMs: number;
  reasons: Record<string, number>;
}

const FOCUSABLE =
  'button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

const boolDefaultTrue = {
  fromAttribute: (value: string | null) => value !== 'false',
  toAttribute: (value: boolean) => (value ? null : 'false'),
};

const registry = new Map<string, WarPopover>();
const factories = new Map<string, Partial<WarPopover>>();
const groupClosedAt = new Map<string, number>();
let instances = 0;
let counter = 0;

/**
 * Floating panel attached to an anchor: details, menus, forms, confirmations and tours.
 * Put the anchor in the `trigger` slot or point `anchor` at any element.
 * @tag war-popover
 * @slot - Panel body.
 * @slot trigger - Element that opens the popover.
 * @slot header - Replaces the heading.
 * @slot footer - Footer content.
 * @slot empty - Shown when the item list is empty.
 * @fires {CustomEvent<WarPopoverOpenChangeDetail>} war-open-change - The popover opened or closed, or asks to in controlled mode.
 * @fires {CustomEvent<WarPopoverOpenChangeDetail>} war-before-open - Cancel it to keep the popover closed.
 * @fires {CustomEvent<WarPopoverOpenChangeDetail>} war-before-close - Cancel it to keep the popover open.
 * @fires {CustomEvent<WarPopoverOpenChangeDetail>} war-after-open - The opening transition ended.
 * @fires {CustomEvent<WarPopoverOpenChangeDetail>} war-after-close - The closing transition ended.
 * @fires {CustomEvent<{reason: string}>} war-blocked - Opening was refused.
 * @fires {CustomEvent<{id: string}>} war-action - A footer action ran.
 * @fires {CustomEvent<{id: string}>} war-select - A list item was chosen.
 * @fires {CustomEvent<void>} war-confirm - The confirm button was pressed.
 * @fires {CustomEvent<void>} war-cancel - The cancel button was pressed.
 * @fires {CustomEvent<{value: string}>} war-change - The picker value changed.
 * @fires {CustomEvent<{step: number}>} war-step - The tour moved.
 * @fires {CustomEvent<{error: string}>} war-error - Lazy content or an action failed.
 * @fires {CustomEvent<{message: string}>} war-announce - Text was sent to the live region.
 * @csspart panel - The floating surface.
 * @csspart header - Header row.
 * @csspart heading - Heading text.
 * @csspart body - Scrollable body.
 * @csspart footer - Footer row.
 * @csspart arrow - Pointer arrow.
 * @csspart item - One menu or list item.
 * @csspart backdrop - Dimmed page behind a modal popover.
 */
export class WarPopover extends WarElement {
  static override properties = {
    open: { type: Boolean, reflect: true },
    defaultOpen: { type: Boolean, attribute: 'default-open' },
    controlled: { type: Boolean },
    disabled: { type: Boolean, reflect: true },
    trigger: {},
    openDelay: { type: Number, attribute: 'open-delay' },
    closeDelay: { type: Number, attribute: 'close-delay' },
    pressDelay: { type: Number, attribute: 'press-delay' },
    anchor: {},
    anchorPoint: { attribute: false },
    anchorRect: { attribute: false },
    canOpen: { attribute: false },
    openOnLoad: { type: Boolean, attribute: 'open-on-load' },
    persistKey: { attribute: 'persist-key' },
    persistDays: { type: Number, attribute: 'persist-days' },
    transition: { reflect: true },
    duration: { type: Number },
    placement: { reflect: true },
    offset: { type: Number },
    alignOffset: { type: Number, attribute: 'align-offset' },
    flip: { converter: boolDefaultTrue },
    shift: { converter: boolDefaultTrue },
    collisionPadding: { type: Number, attribute: 'collision-padding' },
    arrow: { type: Boolean },
    arrowSize: { type: Number, attribute: 'arrow-size' },
    arrowStyle: { attribute: 'arrow-style' },
    matchWidth: { type: Boolean, attribute: 'match-width' },
    maxHeight: { type: Number, attribute: 'max-height' },
    maxWidth: { type: Number, attribute: 'max-width' },
    closeOnScroll: { type: Boolean, attribute: 'close-on-scroll' },
    followScroll: { converter: boolDefaultTrue, attribute: 'follow-scroll' },
    hideWhenDetached: { type: Boolean, attribute: 'hide-when-detached' },
    zIndex: { type: Number, attribute: 'z-index' },
    group: {},
    skipDelay: { type: Number, attribute: 'skip-delay' },
    movable: { type: Boolean },
    dock: {},
    sheetBelow: { type: Number, attribute: 'sheet-below' },
    heading: {},
    content: {},
    contentHtml: { attribute: false },
    template: { attribute: false },
    data: { attribute: false },
    loadContent: { attribute: false },
    cache: { converter: boolDefaultTrue },
    loading: { type: Boolean },
    error: {},
    pattern: {},
    items: { attribute: false },
    actions: { attribute: false },
    media: {},
    mediaAlt: { attribute: 'media-alt' },
    size: { reflect: true },
    density: { reflect: true },
    closable: { type: Boolean },
    closeOnOutside: {
      converter: boolDefaultTrue,
      attribute: 'close-on-outside',
    },
    closeOnEscape: { converter: boolDefaultTrue, attribute: 'close-on-escape' },
    autoFocus: { type: Boolean, attribute: 'auto-focus' },
    returnFocus: { converter: boolDefaultTrue, attribute: 'return-focus' },
    modal: { type: Boolean, reflect: true },
    trapFocus: { type: Boolean, attribute: 'trap-focus' },
    tabInto: { type: Boolean, attribute: 'tab-into' },
    keymap: { attribute: false },
    hoverBridge: { converter: boolDefaultTrue, attribute: 'hover-bridge' },
    guard: { attribute: false },
    swipeToClose: { type: Boolean, attribute: 'swipe-to-close' },
    lockScroll: { type: Boolean, attribute: 'lock-scroll' },
    backdrop: { type: Boolean },
    spotlight: { type: Boolean },
    announce: {},
    variant: { reflect: true },
    autoClose: { type: Number, attribute: 'auto-close' },
    steps: { attribute: false },
    stepIndex: { type: Number, attribute: 'step-index' },
    picker: {},
    value: {},
    validationMessages: { attribute: false },
    name: { reflect: true },
    elevation: {},
    severity: {},
    icon: {},
    avatar: {},
    badge: {},
    tone: {},
    fadeEdges: { type: Boolean, attribute: 'fade-edges' },
    shape: {},
    motion: { reflect: true },
    theme: { reflect: true },
    printMode: { reflect: true, attribute: 'print-mode' },
    inline: { type: Boolean, reflect: true },
    label: {},
    description: {},
    numberingSystem: { attribute: 'numbering-system' },
    calendar: {},
    timeZone: { attribute: 'time-zone' },
    messages: { attribute: false },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale' },
    writingMode: { attribute: 'writing-mode' },
    testId: { attribute: 'test-id' },
    brand: {},
    accentPalette: { attribute: 'accent-palette' },
    dataAdapter: { attribute: 'data-adapter' },
    rawData: { attribute: false },
    maxItems: { type: Number, attribute: 'max-items' },
    lazyParts: {
      converter: { fromAttribute: (v: string | null) => v !== 'false' },
      attribute: 'lazy-parts',
    },
    boundary: {},
    safeArea: { type: Boolean, attribute: 'safe-area' },
    safeAreaPadding: { type: Number, attribute: 'safe-area-padding' },
    clock: { attribute: false },
    busyContent: { state: true },
    present: { state: true },
    phase: { state: true },
  };

  static override styles: CSSResultGroup = [WarElement.styles, popoverStyles];

  declare open: boolean;
  declare defaultOpen: boolean;
  declare controlled: boolean;
  declare disabled: boolean;
  /** Space separated: click, hover, focus, longpress, contextmenu, manual. */
  declare trigger: string;
  declare openDelay: number;
  declare closeDelay: number;
  declare pressDelay: number;
  /** Element, CSS selector, or `selection` to follow the selected text. */
  declare anchor: string | Element | undefined;
  declare anchorPoint: WarPopoverPoint | undefined;
  declare anchorRect: WarPopoverRect | undefined;
  /** Rule checked before opening; may be async. */
  declare canOpen: (() => boolean | Promise<boolean>) | undefined;
  declare openOnLoad: boolean;
  declare persistKey: string;
  declare persistDays: number;
  declare transition: 'fade' | 'scale' | 'slide' | 'none';
  declare duration: number;
  declare placement: WarPopoverPlacement;
  declare offset: number;
  declare alignOffset: number;
  declare flip: boolean;
  declare shift: boolean;
  declare collisionPadding: number;
  declare arrow: boolean;
  declare arrowSize: number;
  declare arrowStyle: 'point' | 'round' | 'bar' | 'dot';
  declare matchWidth: boolean;
  declare maxHeight: number;
  declare maxWidth: number;
  declare closeOnScroll: boolean;
  declare followScroll: boolean;
  declare hideWhenDetached: boolean;
  declare zIndex: number;
  declare group: string;
  declare skipDelay: number;
  declare movable: boolean;
  declare dock: WarPopoverDock;
  declare sheetBelow: number;
  declare heading: string;
  declare content: string;
  /** Markup that is sanitised before it is shown. */
  declare contentHtml: string;
  declare template:
    ((data: unknown, format: WarPopoverFormatters) => unknown) | undefined;
  declare data: unknown;
  declare loadContent:
    | ((signal: AbortSignal, format: WarPopoverFormatters) => Promise<unknown>)
    | undefined;
  declare cache: boolean;
  declare loading: boolean;
  declare error: string;
  declare pattern: WarPopoverPattern;
  declare items: readonly WarPopoverItem[] | undefined;
  declare actions: readonly WarPopoverAction[] | undefined;
  declare media: string;
  declare mediaAlt: string;
  declare size: WarPopoverSize;
  declare density: 'compact' | 'comfortable' | 'spacious' | undefined;
  declare closable: boolean;
  declare closeOnOutside: boolean;
  declare closeOnEscape: boolean;
  declare autoFocus: boolean;
  declare returnFocus: boolean;
  declare modal: boolean;
  declare trapFocus: boolean;
  /** Tab from the anchor moves into a non-modal panel. */
  declare tabInto: boolean;
  /** Extra keys handled while the popover is open. */
  declare keymap: Record<string, () => unknown> | undefined;
  declare hoverBridge: boolean;
  declare guard:
    ((reason: WarPopoverReason) => boolean | Promise<boolean>) | undefined;
  declare swipeToClose: boolean;
  declare lockScroll: boolean;
  declare backdrop: boolean;
  declare spotlight: boolean;
  declare announce: WarPopoverAnnounce;
  declare variant: WarPopoverVariant;
  declare autoClose: number;
  declare steps: readonly WarPopoverStep[] | undefined;
  declare stepIndex: number;
  declare picker: WarPopoverPicker;
  declare value: string;
  declare validationMessages: readonly string[] | undefined;
  declare name: string;
  declare elevation: WarPopoverElevation;
  declare severity: WarPopoverSeverity;
  declare icon: string;
  declare avatar: string;
  declare badge: string;
  declare tone: 'default' | 'inverted';
  declare fadeEdges: boolean;
  declare shape: WarPopoverShape;
  declare motion: WarPopoverMotion;
  declare theme: WarPopoverTheme;
  declare printMode: 'default' | 'note' | 'hidden';
  /** Part of the page flow instead of floating, for print and galleries. */
  declare inline: boolean;
  declare label: string;
  declare description: string;
  declare numberingSystem: string;
  declare calendar: string;
  declare timeZone: string;
  /** Overrides of the built-in strings, for example `{ popoverClose: 'Dismiss' }`. */
  declare messages: Record<string, string> | undefined;
  declare pseudoLocale: boolean;
  declare writingMode: 'horizontal' | 'vertical';
  declare testId: string;
  /** Brand colour (`#hex`) or JSON `{color, radius, font, scheme}`: builds a full theme with contrast checks. */
  declare brand: string;
  /** Palette name (`okabe-ito`, `blues`...) or a comma separated list of `#hex` colours. */
  declare accentPalette: string;
  /** Adapter name or object that converts `rawData` to what the popover shows. */
  declare dataAdapter: WarPopoverAdapterName | WarPopoverAdapter | '';
  /** Data in the shape of the legacy model; shown through `adapter`. */
  declare rawData: unknown;
  /** Longest list rendered; the rest is summarised as text. 0 shows everything. */
  declare maxItems: number;
  /** Render the body only while the popover is open, so many instances stay light. */
  declare lazyParts: boolean;
  /** CSS selector, or element, that limits collision detection instead of the viewport. */
  declare boundary: string | Element | null;
  /** Keep the panel clear of notches and home indicators (`env(safe-area-inset-*)`). */
  declare safeArea: boolean;
  /** Extra pixels added to every safe-area inset. */
  declare safeAreaPadding: number;
  /** Time source used by statistics and persistence. */
  declare clock: (() => number) | undefined;

  declare private busyContent: unknown;
  declare protected present: boolean;
  declare private phase: 'closed' | 'opening' | 'open' | 'closing';

  /** Recent events, newest last (at most 50). */
  readonly eventLog: { type: string; detail: unknown; at: number }[] = [];

  private readonly localize = new LocalizeController(this);
  private readonly uid = `war-popover-${++counter}`;
  private anchorElement: Element | null = null;
  private anchorCleanup: (() => void)[] = [];
  private openCleanup: (() => void)[] = [];
  private unsubscribeConfig?: () => void;
  private frame = 0;
  private frames = 0;
  private openTimer?: ReturnType<typeof setTimeout>;
  private closeTimer?: ReturnType<typeof setTimeout>;
  private phaseTimer?: ReturnType<typeof setTimeout>;
  private autoTimer?: ReturnType<typeof setTimeout>;
  private reason: WarPopoverReason = 'api';
  private pinned = false;
  private openedAt = 0;
  private abort?: AbortController;
  private loaded = false;
  private bound = false;
  private pendingBlur = false;
  private restoring = false;
  private placedAt = '';
  private positionMs = 0;
  private renders = 0;
  private lastSummary = '';
  private selectionRect?: DOMRect;
  private readonly stats: WarPopoverStats = {
    opens: 0,
    closes: 0,
    openMs: 0,
    reasons: {},
  };
  private readonly layer = {
    suspendTrap: () => {},
    resumeTrap: () => {},
  };

  constructor() {
    super();
    Object.assign(this, {
      open: false,
      defaultOpen: false,
      controlled: false,
      disabled: false,
      trigger: 'click',
      openDelay: 200,
      closeDelay: 200,
      pressDelay: 500,
      openOnLoad: false,
      persistKey: '',
      persistDays: 0,
      transition: 'fade',
      duration: 150,
      placement: 'bottom',
      offset: 8,
      alignOffset: 0,
      flip: true,
      shift: true,
      collisionPadding: 8,
      arrow: false,
      arrowSize: 10,
      arrowStyle: 'point',
      matchWidth: false,
      maxHeight: 0,
      maxWidth: 0,
      closeOnScroll: false,
      followScroll: true,
      hideWhenDetached: false,
      zIndex: 0,
      group: '',
      skipDelay: 300,
      movable: false,
      dock: 'none',
      sheetBelow: 0,
      heading: '',
      content: '',
      contentHtml: '',
      cache: true,
      loading: false,
      error: '',
      pattern: 'none',
      media: '',
      mediaAlt: '',
      size: 'md',
      closable: false,
      closeOnOutside: true,
      closeOnEscape: true,
      autoFocus: false,
      returnFocus: true,
      modal: false,
      trapFocus: false,
      tabInto: false,
      hoverBridge: true,
      swipeToClose: false,
      lockScroll: false,
      backdrop: false,
      spotlight: false,
      announce: 'off',
      variant: 'default',
      autoClose: 0,
      stepIndex: 0,
      picker: 'none',
      value: '',
      name: '',
      elevation: 'default',
      severity: 'none',
      icon: '',
      avatar: '',
      badge: '',
      tone: 'default',
      fadeEdges: false,
      shape: 'rounded',
      motion: 'auto',
      theme: 'auto',
      printMode: 'default',
      inline: false,
      label: '',
      description: '',

      numberingSystem: '',
      calendar: '',
      timeZone: '',
      pseudoLocale: false,
      writingMode: 'horizontal',
      testId: '',
      brand: '',
      accentPalette: '',
      dataAdapter: '',
      maxItems: 0,
      lazyParts: true,
      boundary: null,
      safeArea: false,
      safeAreaPadding: 0,
      present: false,
      phase: 'closed',
    } satisfies Partial<Record<string, unknown>>);
  }

  /** Registers options for a popover that is created the first time it is opened by name. */
  static registerPopover(name: string, options: Partial<WarPopover>): void {
    factories.set(name, options);
  }

  /** Opens the popover registered under `name`, optionally next to `anchor`. */
  static openByName(name: string, anchor?: Element): WarPopover | undefined {
    let found = registry.get(name);
    const options = factories.get(name);
    if (!found && options) {
      found = document.createElement('war-popover') as WarPopover;
      Object.assign(found, { trigger: 'manual' }, options, { name });
      document.body.append(found);
      registry.set(name, found);
    }
    if (!found) return undefined;
    if (anchor) found.anchor = anchor;
    void found.show();
    return found;
  }

  protected text(
    key: string,
    values?: Record<string, string | number>,
  ): string {
    let text = this.messages?.[key] ?? WarUIConfig.get().i18n?.[key];
    if (text === undefined) text = this.localize.message(key, values);
    for (const [name, value] of Object.entries(values ?? {}))
      text = text.split(`{${name}}`).join(String(value));
    return this.pseudoLocale ? pseudo(text) : text;
  }

  /** Locale-aware helpers for the current language, calendar and time zone. */
  get format(): WarPopoverFormatters {
    return popoverFormatters(this.localize.locale, {
      numberingSystem: this.numberingSystem,
      calendar: this.calendar,
      timeZone: this.timeZone,
    });
  }

  protected now(): number {
    return this.clock ? this.clock() : Date.now();
  }

  private record(type: string, detail: unknown): void {
    this.eventLog.push({ type, detail, at: this.now() });
    if (this.eventLog.length > 50) this.eventLog.shift();
  }

  protected fire(name: string, detail: unknown, cancelable = false): boolean {
    this.record(`war-${name}`, detail);
    return this.emit(name, detail, { cancelable });
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.unsubscribeConfig = WarUIConfig.subscribe(() => this.requestUpdate());
    instances++;
    if (this.name) registry.set(this.name, this);
    void this.updateComplete.then(() => {
      if (!this.isConnected) return;
      this.bindAnchor();
      this.bound = true;
      if (this.defaultOpen) this.request(true, 'load');
      else if (this.openOnLoad && !this.dismissedBefore())
        this.openTimer = setTimeout(
          () => void this.show('load'),
          this.openDelay,
        );
      if (this.open && !this.present) this.mount();
    });
  }

  override disconnectedCallback(): void {
    this.unsubscribeConfig?.();
    this.unsubscribeConfig = undefined;
    instances--;
    if (registry.get(this.name) === this) registry.delete(this.name);
    this.clearTimers();
    this.bound = false;
    this.unbindAnchor();
    this.unmount(true);
    this.abort?.abort();
    super.disconnectedCallback();
  }

  /** Closes, detaches listeners and removes the element. */
  destroy(): void {
    this.remove();
  }

  private clearTimers(): void {
    clearTimeout(this.openTimer);
    clearTimeout(this.closeTimer);
    clearTimeout(this.phaseTimer);
    clearTimeout(this.autoTimer);
  }

  /** Opens the popover. Resolves `false` when a rule or listener refuses. */
  async show(reason: WarPopoverReason = 'api'): Promise<boolean> {
    clearTimeout(this.closeTimer);
    if (this.open) return true;
    if (this.disabled || this.anchorDisabled()) {
      this.fire('blocked', { reason: 'disabled' });
      return false;
    }
    if (!this.fire('before-open', { open: true, reason }, true)) {
      this.fire('blocked', { reason: 'cancelled' });
      return false;
    }
    if (this.canOpen) {
      let allowed = false;
      try {
        allowed = await this.canOpen();
      } catch {
        allowed = false;
      }
      if (!allowed) {
        this.fire('blocked', { reason: 'rule' });
        return false;
      }
    }
    this.request(true, reason);
    await this.settled();
    return this.open;
  }

  /** Closes the popover. Resolves `false` when a listener or guard refuses. */
  async hide(reason: WarPopoverReason = 'api'): Promise<boolean> {
    clearTimeout(this.openTimer);
    if (!this.open) return true;
    if (!this.fire('before-close', { open: false, reason }, true)) return false;
    if (this.guard && !(await this.guard(reason))) return false;
    this.request(false, reason);
    await this.settled();
    return !this.open;
  }

  /** Opens when closed, closes when open. */
  toggle(reason: WarPopoverReason = 'api'): Promise<boolean> {
    return this.open ? this.hide(reason) : this.show(reason);
  }

  private request(open: boolean, reason: WarPopoverReason): void {
    this.reason = reason;
    if (!this.controlled) this.open = open;
    this.fire('open-change', { open, reason });
  }

  private async settled(): Promise<void> {
    await this.updateComplete;
    if (this.effectiveDuration() > 0)
      await new Promise((done) =>
        setTimeout(done, this.effectiveDuration() + 20),
      );
  }

  private effectiveDuration(): number {
    if (this.transition === 'none' || this.motion === 'reduce') return 0;
    const reduced = this.ownerDocument.defaultView?.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    return reduced && this.motion !== 'full' ? 0 : Math.max(0, this.duration);
  }

  private dismissedBefore(): boolean {
    if (!this.persistKey) return false;
    try {
      const at = Number(
        localStorage.getItem(`war-popover:${this.persistKey}`) ?? NaN,
      );
      if (Number.isNaN(at)) return false;
      return !this.persistDays || this.now() - at < this.persistDays * 864e5;
    } catch {
      return false;
    }
  }

  /** Forgets that a persisted popover was dismissed. */
  resetPersistence(): void {
    try {
      localStorage.removeItem(`war-popover:${this.persistKey}`);
    } catch {
      /* storage disabled */
    }
  }

  protected get panel(): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>('[part="panel"]');
  }

  protected resolveAnchor(): Element | null {
    const step = this.steps?.[this.stepIndex];
    const wanted = step?.anchor ?? this.anchor;
    if (wanted instanceof Element) return wanted;
    if (wanted && wanted !== 'selection') {
      const root = this.getRootNode() as Document | ShadowRoot;
      return (
        root.querySelector(wanted) ?? this.ownerDocument.querySelector(wanted)
      );
    }
    return this.querySelector(':scope > [slot="trigger"]');
  }

  protected anchorDisabled(): boolean {
    return !!this.anchorElement?.matches(':disabled, [aria-disabled="true"]');
  }

  private unbindAnchor(): void {
    for (const dispose of this.anchorCleanup.splice(0)) dispose();
    this.anchorElement = null;
  }

  protected listen<T extends Event>(
    store: (() => void)[],
    target: EventTarget,
    type: string,
    handler: (event: T) => void,
    capture = false,
  ): void {
    target.addEventListener(type, handler as EventListener, capture);
    store.push(() =>
      target.removeEventListener(type, handler as EventListener, capture),
    );
  }

  private has(trigger: string): boolean {
    return this.trigger.split(/[\s|]+/).includes(trigger);
  }

  private later(open: boolean, reason: WarPopoverReason): void {
    clearTimeout(this.openTimer);
    clearTimeout(this.closeTimer);
    if (open) {
      const warm =
        this.group &&
        Date.now() - (groupClosedAt.get(this.group) ?? 0) < this.skipDelay;
      const delay = warm ? 0 : this.openDelay;
      if (delay <= 0) void this.show(reason);
      else this.openTimer = setTimeout(() => void this.show(reason), delay);
    } else if (!this.pinned) {
      this.closeTimer = setTimeout(
        () => void this.hide(reason),
        this.closeDelay,
      );
    }
  }

  private bindAnchor(): void {
    this.unbindAnchor();
    const store = this.anchorCleanup;
    if (this.anchor === 'selection') {
      this.bindSelection(store);
      return;
    }
    const el = this.resolveAnchor() as HTMLElement | null;
    this.anchorElement = el;
    if (!el) return;
    if (this.variant !== 'tooltip' && !this.has('manual'))
      el.setAttribute(
        'aria-haspopup',
        this.pattern === 'none' ? 'dialog' : this.pattern,
      );
    let touch = false;
    let pointer = false;
    let pressTimer: ReturnType<typeof setTimeout> | undefined;
    let pressed = false;
    let origin = { x: 0, y: 0 };
    this.listen<PointerEvent>(store, el, 'pointerdown', (event) => {
      touch = event.pointerType === 'touch';
      pointer = true;
      pressed = false;
      origin = { x: event.clientX, y: event.clientY };
      if (this.has('longpress'))
        pressTimer = setTimeout(() => {
          pressed = true;
          navigator.vibrate?.(10);
          void this.show('longpress');
        }, this.pressDelay);
    });
    const cancelPress = () => clearTimeout(pressTimer);
    this.listen<PointerEvent>(store, el, 'pointermove', (event) => {
      if (Math.hypot(event.clientX - origin.x, event.clientY - origin.y) > 10)
        cancelPress();
    });
    this.listen(store, el, 'pointerup', () => {
      cancelPress();
      setTimeout(() => (pointer = false));
    });
    this.listen(store, el, 'pointercancel', cancelPress);
    store.push(cancelPress);
    this.listen<MouseEvent>(store, el, 'click', (event) => {
      pointer = false;
      if (pressed) {
        pressed = false;
        return;
      }
      const tapFallback = this.has('hover') && touch;
      if (!this.has('click') && !tapFallback) return;
      event.preventDefault();
      clearTimeout(this.openTimer);
      if (this.open && this.has('hover') && this.has('click') && !this.pinned) {
        this.pinned = true;
        return;
      }
      if (this.open) void this.hide('click');
      else {
        this.pinned = this.has('click');
        void this.show('click');
      }
    });
    this.listen<KeyboardEvent>(store, el, 'keydown', (event) => {
      const native = el.matches('button, a[href], input, select, summary');
      if (
        !native &&
        this.has('click') &&
        (event.key === 'Enter' || event.key === ' ')
      ) {
        event.preventDefault();
        void this.toggle('keyboard');
      }
      if (
        (this.has('contextmenu') || this.has('longpress')) &&
        (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10'))
      ) {
        event.preventDefault();
        void this.show('keyboard');
      }
      if (event.key === 'Tab' && !event.shiftKey && this.tabInto && this.open) {
        const first = this.focusables()[0];
        if (first) {
          event.preventDefault();
          first.focus();
        }
      }
    });
    this.listen<MouseEvent>(store, el, 'contextmenu', (event) => {
      if (!this.has('contextmenu')) return;
      event.preventDefault();
      void this.show('contextmenu');
    });
    this.listen<PointerEvent>(store, el, 'pointerenter', (event) => {
      if (this.has('hover') && event.pointerType !== 'touch')
        this.later(true, 'hover');
    });
    this.listen<PointerEvent>(store, el, 'pointerleave', (event) => {
      if (this.has('hover') && event.pointerType !== 'touch')
        this.later(false, 'hover');
    });
    this.listen(store, el, 'focusin', () => {
      if (!this.has('focus') || this.restoring) return;
      // Mouse focus is ignored when a click trigger already handles the pointer.
      if (pointer && this.has('click')) return;
      void this.show('focus');
    });
    this.listen<FocusEvent>(store, el, 'focusout', (event) => {
      if (!this.has('focus') || this.pinned) return;
      if (this.containsNode(event.relatedTarget as Node | null)) return;
      void this.hide('blur');
    });
  }

  private bindSelection(store: (() => void)[]): void {
    const doc = this.ownerDocument;
    let timer: ReturnType<typeof setTimeout> | undefined;
    this.listen(store, doc, 'selectionchange', () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const selection = doc.getSelection();
        const scope = this.parentElement;
        if (
          selection &&
          !selection.isCollapsed &&
          scope?.contains(selection.anchorNode)
        ) {
          this.selectionRect = selection.getRangeAt(0).getBoundingClientRect();
          if (this.open) void this.reposition();
          else void this.show('selection');
        } else if (this.open && !this.containsNode(doc.activeElement)) {
          void this.hide('blur');
        }
      }, 100);
    });
    store.push(() => clearTimeout(timer));
  }

  protected containsNode(node: Node | null): boolean {
    if (!node) return false;
    return this.contains(node) || !!this.shadowRoot?.contains(node);
  }

  private reference(): Element | VirtualElement | null {
    const rect =
      this.anchor === 'selection'
        ? this.selectionRect
        : (this.anchorRect ??
          (this.anchorPoint && { ...this.anchorPoint, width: 0, height: 0 }));
    if (rect) {
      const { x, y, width, height } = rect;
      return {
        getBoundingClientRect: () => new DOMRect(x, y, width, height),
      };
    }
    return this.anchorElement ?? this.resolveAnchor() ?? this;
  }

  /** Recomputes the position of the open panel. */
  /** The instance value, else the `WarUIConfig` default, else comfortable. */
  protected effectiveDensity(): 'compact' | 'comfortable' | 'spacious' {
    const value = this.density ?? WarUIConfig.get().density;
    return value === 'compact' || value === 'spacious' ? value : 'comfortable';
  }

  /** The element that limits collision detection, or `undefined` for the viewport. */
  boundaryElement(): Element | undefined {
    if (!this.boundary) return undefined;
    if (typeof this.boundary !== 'string') return this.boundary;
    return (
      (this.getRootNode() as Document | ShadowRoot).querySelector(
        this.boundary,
      ) ?? undefined
    );
  }

  /** Safe-area insets in pixels. `--war-safe-area-*` custom properties simulate a notch. */
  safeInsets(): { top: number; right: number; bottom: number; left: number } {
    const doc = this.ownerDocument;
    const probe = doc.createElement('div');
    const sides = ['top', 'right', 'bottom', 'left'] as const;
    probe.style.setProperty('position', 'fixed');
    probe.style.setProperty('visibility', 'hidden');
    probe.style.setProperty('pointer-events', 'none');
    for (const side of sides)
      probe.style.setProperty(
        `padding-${side}`,
        `max(env(safe-area-inset-${side}, 0px), var(--war-safe-area-${side}, 0px))`,
      );
    this.renderRoot.append(probe);
    const style = getComputedStyle(probe);
    const out = { top: 0, right: 0, bottom: 0, left: 0 };
    for (const side of sides)
      out[side] =
        (Number.parseFloat(style.getPropertyValue(`padding-${side}`)) || 0) +
        this.safeAreaPadding +
        this.collisionPadding;
    probe.remove();
    return out;
  }

  async reposition(): Promise<void> {
    const panel = this.panel;
    const reference = this.reference();
    if (!panel || !reference || !this.present || this.inline) return;
    const sheet =
      this.sheetBelow > 0 &&
      (this.ownerDocument.defaultView?.innerWidth ?? Infinity) <
        this.sheetBelow;
    panel.dataset.presentation = sheet ? 'sheet' : 'floating';
    if (sheet) return;
    if (this.dock !== 'none') {
      const [block, inline] = this.dock.split('-') as [string, string];
      panel.style.inset = 'auto';
      panel.style.setProperty(block === 'top' ? 'top' : 'bottom', '0.5rem');
      panel.style.setProperty(
        inline === 'start' ? 'inset-inline-start' : 'inset-inline-end',
        '0.5rem',
      );
      return;
    }
    if (this.matchWidth && reference instanceof Element) {
      panel.style.inlineSize = `${reference.getBoundingClientRect().width}px`;
    }
    const tip = this.renderRoot.querySelector<HTMLElement>('[part="arrow"]');
    const padding = this.collisionPadding;
    const edge = this.safeArea ? this.safeInsets() : undefined;
    const collide = {
      padding: edge ?? padding,
      ...(this.boundaryElement() ? { boundary: this.boundaryElement() } : {}),
    };
    const started = performance.now();
    let result: Awaited<ReturnType<typeof computePosition>>;
    try {
      result = await computePosition(reference, panel, {
        strategy: 'fixed',
        placement: this.placement,
        middleware: [
          offset({
            mainAxis: this.offset + (tip ? this.arrowSize / 2 : 0),
            alignmentAxis: this.alignOffset || null,
            crossAxis: this.alignOffset,
          }),
          ...(this.flip ? [flip(collide)] : []),
          ...(this.shift ? [shift(collide)] : []),
          size({
            ...collide,
            apply: ({ availableHeight }) => {
              const limit = this.maxHeight || Math.max(80, availableHeight);
              panel.style.maxBlockSize = `${limit}px`;
            },
          }),
          ...(tip ? [arrow({ element: tip, padding: 6 })] : []),
          ...(this.hideWhenDetached ? [hide()] : []),
        ],
      });
    } catch {
      // Minimal or mocked layout: fall back to the anchor point, never throw.
      const point = this.anchorPoint ?? { x: 0, y: 0 };
      result = {
        x: point.x,
        y: point.y,
        placement: this.placement,
        strategy: 'fixed',
        middlewareData: {},
      };
    }
    this.positionMs = performance.now() - started;
    if (!this.present) return;
    panel.style.left = `${Math.max(0, Number.isFinite(result.x) ? result.x : 0)}px`;
    panel.style.top = `${Math.max(0, Number.isFinite(result.y) ? result.y : 0)}px`;
    panel.style.visibility = result.middlewareData.hide?.referenceHidden
      ? 'hidden'
      : '';
    panel.dataset.placement = result.placement;
    this.placedAt = result.placement;
    if (tip) {
      const { x, y } = result.middlewareData.arrow ?? {};
      tip.style.left = x === undefined ? '' : `${x}px`;
      tip.style.top = y === undefined ? '' : `${y}px`;
    }
    const spot =
      this.renderRoot.querySelector<HTMLElement>('[part="spotlight"]');
    if (spot) {
      const box = reference.getBoundingClientRect();
      Object.assign(spot.style, {
        left: `${box.x - 4}px`,
        top: `${box.y - 4}px`,
        width: `${box.width + 8}px`,
        height: `${box.height + 8}px`,
      });
    }
  }

  private focusables(): HTMLElement[] {
    const panel = this.panel;
    if (!panel) return [];
    const found: HTMLElement[] = [];
    const walk = (node: Element): void => {
      if (node instanceof HTMLSlotElement) {
        for (const child of node.assignedElements()) walk(child);
        return;
      }
      if (node.matches(FOCUSABLE)) found.push(node as HTMLElement);
      for (const child of node.children) walk(child);
    };
    walk(panel);
    return found;
  }

  /** Moves focus into the panel. */
  focusPanel(): void {
    (this.focusables()[0] ?? this.panel)?.focus();
  }

  private mount(): void {
    clearTimeout(this.phaseTimer);
    if (this.present && this.phase !== 'closing') return;
    this.teardownOpen();
    this.present = true;
    this.phase = this.effectiveDuration() ? 'opening' : 'open';
    this.openedAt = this.now();
    this.stats.opens++;
    this.stats.reasons[this.reason] =
      (this.stats.reasons[this.reason] ?? 0) + 1;
    void this.updateComplete.then(() => this.activate());
  }

  private activate(): void {
    const panel = this.panel;
    if (!panel || !this.present || !this.open) return;
    const store = this.openCleanup;
    const doc = this.ownerDocument;
    const view = doc.defaultView!;
    if (!this.inline) {
      try {
        if (!panel.matches(':popover-open')) panel.showPopover?.();
      } catch {
        /* the top layer is optional */
      }
    }
    this.anchorElement?.setAttribute('aria-expanded', 'true');
    this.describeAnchor();
    if (this.group)
      for (const other of this.ownerDocument.querySelectorAll<WarPopover>(
        this.localName,
      ))
        if (
          other !== this &&
          other.group === this.group &&
          other.open &&
          !other.contains(this)
        )
          void other.hide('group');
    stackFor(doc).push(this.layer);
    store.push(() => stackFor(doc).remove(this.layer));
    this.listen<KeyboardEvent>(store, doc, 'keydown', this.onKey);
    this.listen<PointerEvent>(store, doc, 'pointerdown', this.onOutside, true);
    this.listen<FocusEvent>(store, doc, 'focusin', this.onFocusIn, true);
    if (this.closeOnScroll)
      this.listen(
        store,
        view,
        'scroll',
        (event) => {
          if (!event.composedPath().includes(panel)) void this.hide('scroll');
        },
        true,
      );
    const reference = this.reference();
    if (reference) {
      if (this.followScroll && !this.inline)
        store.push(
          autoUpdate(reference, panel, () => this.queueReposition(), {
            animationFrame: false,
          }),
        );
      else void this.reposition();
      this.listen(store, view, 'resize', () => this.queueReposition());
    }
    if (this.lockScroll || this.modal) store.push(lockScroll(doc));
    if (this.phase === 'opening')
      view.requestAnimationFrame(() => {
        if (this.phase === 'opening') this.phase = 'open';
      });
    this.phaseTimer = setTimeout(() => {
      if (!this.open) return;
      this.phase = 'open';
      this.fire('after-open', { open: true, reason: this.reason });
    }, this.effectiveDuration());
    if (this.autoFocus || this.modal || this.pattern !== 'none')
      queueMicrotask(() => this.focusPanel());
    this.startAutoClose();
    if (this.loadContent && (!this.loaded || !this.cache)) void this.refresh();
    this.say(
      this.variant === 'validation'
        ? (this.validationMessages ?? []).join('. ')
        : this.text('popoverOpened', { name: this.accessibleName() }),
    );
  }

  private startAutoClose(): void {
    clearTimeout(this.autoTimer);
    if (this.autoClose > 0 && this.open)
      this.autoTimer = setTimeout(
        () => void this.hide('timeout'),
        this.autoClose,
      );
  }

  /** Coalesces resize and scroll updates into one position calculation per frame. */
  private queueReposition(): void {
    if (this.frame) return;
    const view = this.ownerDocument.defaultView;
    if (!view?.requestAnimationFrame) {
      void this.reposition();
      return;
    }
    this.frame = view.requestAnimationFrame(() => {
      this.frame = 0;
      this.frames++;
      void this.reposition();
    });
  }

  private teardownOpen(): void {
    if (this.frame) {
      this.ownerDocument.defaultView?.cancelAnimationFrame(this.frame);
      this.frame = 0;
    }
    for (const dispose of this.openCleanup.splice(0)) dispose();
    clearTimeout(this.autoTimer);
  }

  private unmount(immediate = false): void {
    if (!this.present) return;
    const focusWasInside = this.containsNode(this.deepActive());
    this.teardownOpen();
    this.abort?.abort();
    this.pinned = false;
    this.stats.closes++;
    this.stats.openMs += this.now() - this.openedAt;
    if (this.group) groupClosedAt.set(this.group, Date.now());
    this.anchorElement?.setAttribute('aria-expanded', 'false');
    const reason = this.reason;
    if (
      this.persistKey &&
      ['close-button', 'escape', 'action', 'confirm', 'cancel'].includes(reason)
    )
      try {
        localStorage.setItem(
          `war-popover:${this.persistKey}`,
          String(this.now()),
        );
      } catch {
        /* storage disabled */
      }
    if (
      this.returnFocus &&
      focusWasInside &&
      !['outside', 'blur', 'group'].includes(reason)
    ) {
      this.restoring = true;
      (this.anchorElement as HTMLElement | null)?.focus();
      this.restoring = false;
    }
    const finish = () => {
      const panel = this.panel;
      try {
        if (panel?.matches(':popover-open')) panel.hidePopover();
      } catch {
        /* no top layer */
      }
      this.present = false;
      this.phase = 'closed';
      this.fire('after-close', { open: false, reason });
    };
    clearTimeout(this.phaseTimer);
    const duration = immediate ? 0 : this.effectiveDuration();
    if (duration) {
      this.phase = 'closing';
      this.phaseTimer = setTimeout(finish, duration);
    } else finish();
    if (!immediate)
      this.say(this.text('popoverClosed', { name: this.accessibleName() }));
  }

  protected deepActive(): Element | null {
    let active = this.ownerDocument.activeElement;
    while (active?.shadowRoot?.activeElement)
      active = active.shadowRoot.activeElement;
    return active;
  }

  private isTop(): boolean {
    return stackFor(this.ownerDocument).top === this.layer;
  }

  private readonly onKey = (event: KeyboardEvent): void => {
    if (event.defaultPrevented) return;
    if (event.key === 'Escape') {
      if (!this.closeOnEscape || !this.isTop()) return;
      event.preventDefault();
      void this.hide('escape');
      return;
    }
    const custom = this.keymap?.[event.key];
    if (custom && this.isTop()) {
      event.preventDefault();
      custom();
      return;
    }
    const inside = event.composedPath().includes(this.panel!);
    if (event.key === 'Tab' && inside && this.isTop()) {
      const items = this.focusables();
      const index = items.indexOf(this.deepActive() as HTMLElement);
      const leaving = event.shiftKey ? index <= 0 : index === items.length - 1;
      if (!leaving) return;
      if (this.modal || this.trapFocus) {
        event.preventDefault();
        items[event.shiftKey ? items.length - 1 : 0]?.focus();
      } else if (this.tabInto && this.anchorElement) {
        (this.anchorElement as HTMLElement).focus();
        if (event.shiftKey) event.preventDefault();
        void this.hide('blur');
      }
    }
  };

  private readonly onOutside = (event: PointerEvent): void => {
    if (!this.closeOnOutside || this.modal) return;
    const path = event.composedPath();
    if (path.includes(this.panel!)) return;
    if (this.anchorElement && path.includes(this.anchorElement)) return;
    if (path.includes(this) && !path.includes(this.anchorElement!)) {
      const backdrop = this.renderRoot.querySelector('[part="backdrop"]');
      if (!backdrop || !path.includes(backdrop)) return;
    }
    void this.hide('outside');
  };

  private readonly onFocusIn = (event: FocusEvent): void => {
    if (!(this.modal || this.trapFocus) || !this.isTop()) return;
    const path = event.composedPath();
    if (!path.includes(this.panel!) && !path.includes(this)) this.focusPanel();
  };

  private say(message: string): void {
    const level = this.variant === 'validation' ? 'assertive' : this.announce;
    if (level === 'off' || !message) return;
    const live = this.renderRoot.querySelector<HTMLElement>('[part="live"]');
    if (live) live.textContent = message;
    this.fire('announce', { message });
  }

  private accessibleName(): string {
    return (
      this.label ||
      this.steps?.[this.stepIndex]?.heading ||
      this.heading ||
      this.text('popoverLabel')
    );
  }

  private describeAnchor(): void {
    if (this.variant === 'tooltip')
      this.anchorElement?.setAttribute('aria-description', this.describe());
  }

  /** Plain-text alternative of what the popover shows. */
  describe(): string {
    const parts = [
      this.heading,
      this.content,
      this.contentHtml &&
        sanitizeHtml(this.contentHtml, this.ownerDocument).textContent,
      this.textContent?.replace(
        this.querySelector('[slot="trigger"]')?.textContent ?? '',
        '',
      ),
      ...(this.items ?? []).map((item) => item.label),
      ...(this.validationMessages ?? []),
      this.description,
    ];
    return parts
      .map((part) => (part || '').trim())
      .filter(Boolean)
      .join('. ')
      .replace(/\s+/g, ' ');
  }

  /** Describes what changed in the text since the previous call. */
  describeChanges(): string {
    const next = this.describe();
    const before = this.lastSummary;
    this.lastSummary = next;
    if (before === next) return 'No change';
    const summary = before ? `Was: ${before}. Now: ${next}` : `Now: ${next}`;
    this.say(summary);
    return summary;
  }

  /** Snapshot for tests and debugging. */
  getState(): WarPopoverState {
    return {
      open: this.open,
      placement: this.placedAt || this.placement,
      loading: this.loading,
      error: this.error,
      step: this.stepIndex,
      pinned: this.pinned,
    };
  }

  /** Local interaction counts. Nothing is sent anywhere. */
  getStats(): WarPopoverStats {
    return { ...this.stats, reasons: { ...this.stats.reasons } };
  }

  /** Render and positioning timings of this instance. */
  diagnostics(): {
    renders: number;
    positionMs: number;
    frames: number;
    instances: number;
    listeners: number;
  } {
    return {
      renders: this.renders,
      positionMs: this.positionMs,
      frames: this.frames,
      instances,
      listeners: this.anchorCleanup.length + this.openCleanup.length,
    };
  }

  /** The current value of every public style token. */
  exportTokens(): Record<string, string> {
    const style = getComputedStyle(this);
    const names = [
      'background',
      'color',
      'border-color',
      'border-width',
      'radius',
      'shadow',
      'padding',
      'width',
      'max-width',
      'z-index',
      'font-size',
      'font-scale',
      'target-size',
      'backdrop',
    ];
    return Object.fromEntries(
      names.map((name) => [
        `--war-popover-${name}`,
        style.getPropertyValue(`--war-popover-${name}`).trim(),
      ]),
    );
  }

  /** Copies the text alternative to the clipboard. */
  async copy(text = this.describe()): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(text);
      this.say(this.text('popoverCopied'));
      this.fire('action', { id: 'copy' });
      return true;
    } catch (error) {
      this.fire('error', { error: String(error) });
      return false;
    }
  }

  /** Uses the system share sheet, or copies when there is none. */
  async share(): Promise<'shared' | 'copied' | 'failed'> {
    const text = this.describe();
    if (navigator.share) {
      try {
        await navigator.share({ text });
        this.fire('action', { id: 'share' });
        return 'shared';
      } catch {
        return 'failed';
      }
    }
    return (await this.copy(text)) ? 'copied' : 'failed';
  }

  /** Loads lazy content again. */
  async refresh(): Promise<void> {
    if (!this.loadContent) return;
    this.abort?.abort();
    const abort = (this.abort = new AbortController());
    this.loading = true;
    this.error = '';
    this.loaded = false;
    try {
      const content = await this.loadContent(abort.signal, this.format);
      if (abort.signal.aborted) return;
      this.busyContent = content;
      this.loaded = true;
    } catch (error) {
      if (abort.signal.aborted) return;
      this.error = this.text('popoverError');
      this.fire('error', { error: String(error) });
    } finally {
      if (this.abort === abort) this.loading = false;
    }
    await this.updateComplete;
    void this.reposition();
  }

  /** Retries after an error. */
  retry(): Promise<void> {
    this.error = '';
    return this.refresh();
  }

  /** Moves the tour to a step. */
  goTo(step: number): void {
    const total = this.steps?.length ?? 0;
    if (step < 0 || step >= total) return;
    this.stepIndex = step;
    this.fire('step', { step });
  }

  #brandTokens: string[] = [];
  #brandResult?: { ok: boolean; contrast: ContrastCheck[]; error?: string };
  #paletteReport?: PopoverPaletteReport;
  #brandKey = '';

  /** Contrast report of the current `brand`, or the reason it is invalid. */
  get brandReport():
    { ok: boolean; contrast: ContrastCheck[]; error?: string } | undefined {
    this.#applyTheme();
    return this.#brandResult;
  }

  /** How readable the palette accent is on the page. */
  get paletteReport(): PopoverPaletteReport | undefined {
    this.#applyTheme();
    return this.#paletteReport;
  }

  /** Brand tokens as a stylesheet block to paste. */
  get brandTokensCss(): string {
    const brand = parsePopoverBrand(this.brand);
    return brand ? createPopoverTheme(brand).css(':root') : '';
  }

  #applyTheme(): void {
    const key = `${this.brand}|${this.accentPalette}`;
    if (key === this.#brandKey) return;
    this.#brandKey = key;
    for (const name of this.#brandTokens) this.style.removeProperty(name);
    this.#brandTokens = [];
    this.#brandResult = undefined;
    this.#paletteReport = undefined;
    const write = (tokens: Record<string, string>) => {
      for (const [name, value] of Object.entries(tokens)) {
        this.style.setProperty(name, value);
        this.#brandTokens.push(name);
      }
    };
    const palette = resolvePopoverPalette(this.accentPalette);
    if (palette) {
      const out = popoverPaletteTokens(palette);
      write(out.tokens);
      this.#paletteReport = out.report;
    }
    if (!this.brand) return;
    try {
      const brand = parsePopoverBrand(this.brand);
      if (!brand) throw new TypeError('Invalid brand');
      const theme = createPopoverTheme(brand);
      write(theme.tokens);
      this.#brandResult = { ok: theme.ok, contrast: theme.contrast };
    } catch (error) {
      this.#brandResult = {
        ok: false,
        contrast: [],
        error: (error as Error).message,
      };
    }
  }

  /** The model the popover shows converted back to the shape of `rawData`. */
  toSource(): unknown {
    const adapter = this.#adapter();
    return adapter?.fromModel({
      heading: this.heading,
      content: this.content,
      items: [...(this.items ?? [])],
    });
  }

  #adapter(): PopoverAdapter | undefined {
    return typeof this.dataAdapter === 'string'
      ? (popoverAdapters[this.dataAdapter as PopoverAdapterName])
      : this.dataAdapter || undefined;
  }

  protected override willUpdate(changed: PropertyValues): void {
    this.renders++;
    this.#applyTheme();
    if (changed.has('rawData') || changed.has('dataAdapter')) {
      const adapter = this.#adapter();
      if (adapter && this.rawData !== undefined) {
        const model = adapter.toModel(this.rawData);
        this.heading = model.heading;
        this.content = model.content;
        this.items = model.items;
      }
    }
    if (changed.has('loadContent')) this.loaded = false;
  }

  protected override updated(changed: PropertyValues): void {
    if (changed.has('name') && this.name) registry.set(this.name, this);
    if (
      this.bound &&
      ['anchor', 'trigger', 'variant', 'pattern', 'stepIndex'].some((key) =>
        changed.has(key),
      )
    )
      this.bindAnchor();
    if (changed.has('open')) {
      if (this.open) {
        if (!this.anchorElement) this.bindAnchor();
        this.mount();
      } else this.unmount();
    } else if (this.present && this.open) {
      if (
        ['stepIndex', 'anchorPoint', 'anchorRect', 'anchor'].some((key) =>
          changed.has(key),
        )
      ) {
        this.teardownOpen();
        void this.updateComplete.then(() => this.activate());
      } else if (
        [
          'placement',
          'offset',
          'alignOffset',
          'arrow',
          'matchWidth',
          'maxHeight',
          'dock',
          'content',
          'items',
        ].some((key) => changed.has(key))
      )
        void this.reposition();
    }
  }

  private runAction(action: WarPopoverAction): void {
    this.fire('action', { id: action.id });
    void Promise.resolve()
      .then(() => action.run?.())
      .then(() => {
        if (!action.keepOpen) void this.hide('action');
      })
      .catch((error: unknown) => {
        this.error = String(error);
        this.fire('error', { error: String(error) });
      });
  }

  private choose(item: WarPopoverItem): void {
    if (item.disabled) return;
    this.value = item.id;
    this.fire('select', { id: item.id });
    void this.hide('select');
  }

  private readonly onItemKey = (event: KeyboardEvent): void => {
    const items = [
      ...this.renderRoot.querySelectorAll<HTMLButtonElement>(
        '[part="item"]:not(:disabled)',
      ),
    ];
    const index = items.indexOf(event.target as HTMLButtonElement);
    let next = index;
    if (event.key === 'ArrowDown') next = (index + 1) % items.length;
    else if (event.key === 'ArrowUp')
      next = (index - 1 + items.length) % items.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = items.length - 1;
    else if (event.key.length === 1) {
      const found = items.findIndex((item) =>
        item.textContent
          .trim()
          .toLowerCase()
          .startsWith(event.key.toLowerCase()),
      );
      if (found >= 0) next = found;
      else return;
    } else return;
    event.preventDefault();
    items[next]?.focus();
  };

  private readonly drag = (event: PointerEvent): void => {
    const header = event.currentTarget as HTMLElement;
    if ((event.target as Element).closest('button')) return;
    if (!this.movable && !this.swipeToClose) return;
    const panel = this.panel!;
    const start = panel.getBoundingClientRect();
    const from = { x: event.clientX, y: event.clientY };
    header.setPointerCapture?.(event.pointerId);
    const move = (next: PointerEvent) => {
      if (this.movable) {
        for (const dispose of this.openCleanup.splice(0)) dispose();
        this.moveTo(
          start.x + next.clientX - from.x,
          start.y + next.clientY - from.y,
        );
      }
    };
    const up = (next: PointerEvent) => {
      header.removeEventListener('pointermove', move);
      header.removeEventListener('pointerup', up);
      if (this.swipeToClose && next.clientY - from.y > 40)
        void this.hide('swipe');
      else if (this.movable) {
        this.listen(
          this.openCleanup,
          this.ownerDocument,
          'keydown',
          this.onKey,
        );
        this.listen(
          this.openCleanup,
          this.ownerDocument,
          'pointerdown',
          this.onOutside,
          true,
        );
        stackFor(this.ownerDocument).push(this.layer);
        this.openCleanup.push(() =>
          stackFor(this.ownerDocument).remove(this.layer),
        );
      }
    };
    header.addEventListener('pointermove', move);
    header.addEventListener('pointerup', up);
  };

  private moveTo(x: number, y: number): void {
    const panel = this.panel!;
    panel.style.left = `${x}px`;
    panel.style.top = `${y}px`;
  }

  private readonly moveByKey = (event: KeyboardEvent): void => {
    if (!this.movable) return;
    const step = {
      ArrowLeft: [-10, 0],
      ArrowRight: [10, 0],
      ArrowUp: [0, -10],
      ArrowDown: [0, 10],
    }[event.key];
    if (!step) return;
    event.preventDefault();
    const box = this.panel!.getBoundingClientRect();
    this.moveTo(box.x + step[0]!, box.y + step[1]!);
  };

  protected renderBody(): unknown {
    if (this.error)
      return html`<div part="error" role="alert">
        ${this.error}
        ${
          this.loadContent
            ? html`<button type="button" @click=${() => void this.retry()}>
                ${this.text('popoverRetry')}
              </button>`
            : nothing
        }
      </div>`;
    if (this.loading)
      return html`<div part="loading" role="status">
        ${this.text('popoverLoading')}
      </div>`;
    const step = this.steps?.[this.stepIndex];
    const format = this.template || this.busyContent ? this.format : undefined;
    return html`${
        this.media
          ? html`<img part="media" src=${this.media} alt=${this.mediaAlt} />`
          : nothing
      }
      ${step ? html`<div>${step.content}</div>` : nothing}
      ${
        this.content
          ? html`<div part="content">
              ${this.pseudoLocale ? pseudo(this.content) : this.content}
            </div>`
          : nothing
      }
      ${
        this.contentHtml
          ? sanitizeHtml(this.contentHtml, this.ownerDocument)
          : nothing
      }
      ${this.template ? this.template(this.data, format!) : nothing}
      ${this.busyContent ?? nothing}
      ${
        this.validationMessages
          ? html`<ul part="messages">
              ${this.validationMessages.map((m) => html`<li>${m}</li>`)}
            </ul>`
          : nothing
      }
      ${this.renderItems()} ${this.renderPicker()}
      <slot @slotchange=${() => void this.reposition()}></slot>`;
  }

  private renderItems(): unknown {
    if (!this.items) return nothing;
    if (!this.items.length)
      return html`<div part="empty">
        <slot name="empty">${this.text('popoverEmpty')}</slot>
      </div>`;
    const listbox = this.pattern === 'listbox';
    const all = this.items;
    const shownItems = this.maxItems > 0 ? all.slice(0, this.maxItems) : all;
    const hidden = all.length - shownItems.length;
    return html`<ul
        role=${listbox ? 'listbox' : 'menu'}
        aria-label=${this.accessibleName()}
        @keydown=${this.onItemKey}
      >
        ${shownItems.map(
          (item, index) =>
            html`<li role="none">
              <button
                part="item"
                type="button"
                role=${listbox ? 'option' : 'menuitem'}
                aria-selected=${listbox ? String(this.value === item.id) : nothing}
                aria-posinset=${index + 1}
                aria-setsize=${all.length}
                ?disabled=${item.disabled}
                @click=${() => this.choose(item)}
              >
                ${item.label}
              </button>
            </li>`,
        )}
      </ul>
      ${
        hidden > 0
          ? html`<p part="summary" role="status">
              ${this.text('popoverSummary', {
                shown: shownItems.length,
                total: all.length,
              })}
            </p>`
          : nothing
      }`;
  }

  private renderPicker(): unknown {
    if (this.picker === 'none') return nothing;
    return html`<input
      part="picker"
      type=${this.picker}
      aria-label=${this.text('popoverValue')}
      .value=${this.value}
      @change=${(event: Event) => {
        event.stopPropagation();
        this.value = (event.target as HTMLInputElement).value;
        this.fire('change', { value: this.value });
      }}
    />`;
  }

  private renderFooter(): unknown {
    const buttons: unknown[] = (this.actions ?? []).map(
      (action) =>
        html`<button
          type="button"
          data-severity-action=${action.severity ?? nothing}
          @click=${() => this.runAction(action)}
        >
          ${action.label}
        </button>`,
    );
    if (this.variant === 'confirm')
      buttons.push(
        html`<button
            type="button"
            data-cancel
            @click=${() => {
              this.fire('cancel', undefined);
              void this.hide('cancel');
            }}
          >
            ${this.text('popoverCancel')}
          </button>
          <button
            type="button"
            data-confirm
            data-severity-action=${this.severity === 'danger' ? 'danger' : 'primary'}
            @click=${() => {
              this.fire('confirm', undefined);
              void this.hide('confirm');
            }}
          >
            ${this.text('popoverConfirm')}
          </button>`,
      );
    if (this.steps) {
      const last = this.stepIndex >= this.steps.length - 1;
      buttons.push(
        html`<span part="step">
            ${this.text('popoverStep', {
              current: this.format.number(this.stepIndex + 1),
              total: this.format.number(this.steps.length),
            })}
          </span>
          <button
            type="button"
            data-back
            ?disabled=${this.stepIndex === 0}
            @click=${() => this.goTo(this.stepIndex - 1)}
          >
            ${this.text('popoverBack')}
          </button>
          <button
            type="button"
            data-next
            @click=${() =>
              last ? void this.hide('action') : this.goTo(this.stepIndex + 1)}
          >
            ${this.text(last ? 'popoverDone' : 'popoverNext')}
          </button>`,
      );
    }
    const slotted = !!this.querySelector(':scope > [slot="footer"]');
    return html`<div
      part=${buttons.length || slotted ? 'footer' : 'footer empty-region'}
    >
      <slot name="footer"></slot>${buttons}
    </div>`;
  }

  /** The anchor area; subclasses can supply a built-in trigger. */
  protected renderTrigger(): unknown {
    return html`<slot
      name="trigger"
      @slotchange=${() => this.rebind()}
    ></slot>`;
  }

  /** Attaches the trigger listeners again. */
  protected rebind(): void {
    this.bindAnchor();
  }

  override render(): unknown {
    const step = this.steps?.[this.stepIndex];
    const heading = step?.heading ?? this.heading;
    const custom = !!this.querySelector(':scope > [slot="header"]');
    const hasHeader =
      !!heading ||
      custom ||
      this.closable ||
      !!this.icon ||
      !!this.avatar ||
      !!this.badge;
    const role =
      this.variant === 'tooltip'
        ? 'tooltip'
        : this.variant === 'confirm'
          ? 'alertdialog'
          : 'dialog';
    const shown = this.present || this.inline;
    return html`${this.renderTrigger()}
      ${
        shown && (this.backdrop || this.modal) && !this.spotlight
          ? html`<div part="backdrop"></div>`
          : nothing
      }
      ${shown && this.spotlight ? html`<div part="spotlight"></div>` : nothing}
      <div
        part="panel"
        id=${this.uid}
        popover=${this.inline ? nothing : 'manual'}
        role=${role}
        tabindex="-1"
        ?hidden=${!shown}
        ?inert=${this.phase === 'closing'}
        aria-modal=${this.modal ? 'true' : nothing}
        aria-label=${this.accessibleName()}
        aria-description=${this.description || nothing}
        dir=${this.dir || nothing}
        data-testid=${this.testId || nothing}
        data-state=${this.inline ? 'open' : this.phase}
        data-transition=${this.transition}
        data-variant=${this.variant}
        data-size=${this.size}
        data-density=${this.effectiveDensity()}
        data-elevation=${this.elevation}
        data-severity=${this.severity === 'none' ? nothing : this.severity}
        data-tone=${this.tone}
        data-shape=${this.shape}
        data-arrow-style=${this.arrowStyle}
        data-writing=${this.writingMode}
        ?data-fade=${this.fadeEdges}
        style=${cssomStyle({
          '--_duration': `${this.effectiveDuration()}ms`,
          '--_arrow': `${this.arrowSize}px`,
          ...(this.zIndex ? { '--war-popover-z-index': `${this.zIndex}` } : {}),
          ...(this.maxWidth
            ? { '--war-popover-max-width': `${this.maxWidth}px` }
            : {}),
          ...(this.maxHeight
            ? { '--war-popover-max-height': `${this.maxHeight}px` }
            : {}),
        })}
        @pointerenter=${() => {
          if (this.hoverBridge) clearTimeout(this.closeTimer);
          clearTimeout(this.autoTimer);
        }}
        @pointerleave=${(event: PointerEvent) => {
          if (this.has('hover') && event.pointerType !== 'touch')
            this.later(false, 'hover');
          this.startAutoClose();
        }}
        @focusin=${() => clearTimeout(this.autoTimer)}
        @focusout=${(event: FocusEvent) => {
          const next = event.relatedTarget as Node | null;
          if (
            this.has('focus') &&
            next &&
            !this.containsNode(next) &&
            next !== this.anchorElement
          )
            void this.hide('blur');
        }}
      >
        ${this.arrow ? html`<span part="arrow"></span>` : nothing}
        <div
          part=${hasHeader ? 'header' : 'header empty-region'}
          ?data-movable=${this.movable || this.swipeToClose}
          tabindex=${this.movable ? '0' : nothing}
          @pointerdown=${this.drag}
          @keydown=${this.moveByKey}
        >
          ${
            this.icon
              ? html`<span part="icon" aria-hidden="true">${this.icon}</span>`
              : nothing
          }
          ${
            this.avatar
              ? html`<span part="avatar">
                  ${
                    /^(https?:|data:image|\/)/.test(this.avatar)
                      ? html`<img src=${this.avatar} alt="" />`
                      : this.avatar
                  }
                </span>`
              : nothing
          }
          <span part="heading">
            <slot name="header">
              ${this.pseudoLocale && heading ? pseudo(heading) : heading}
            </slot>
          </span>
          ${this.badge ? html`<span part="badge">${this.badge}</span>` : nothing}
          ${
            this.closable
              ? html`<button
                  type="button"
                  part="close"
                  aria-label=${this.text('popoverClose')}
                  @click=${() => void this.hide('close-button')}
                >
                  ×
                </button>`
              : nothing
          }
        </div>
        <div part="body">
          ${this.lazyParts && !shown ? nothing : this.renderBody()}
        </div>
        ${this.renderFooter()}
      </div>
      <span
        part="live"
        aria-live=${this.variant === 'validation' || this.announce === 'assertive' ? 'assertive' : 'polite'}
      ></span>`;
  }
}

defineWarElement('popover', WarPopover);
