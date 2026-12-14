import { palettes } from '@warlockcode/warui-themes';
import { html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { onServer, releaseServerDialog } from '../../base/server-dialog.js';
import { WarElement } from '../../base/war-element.js';
import { FocusRestoreController } from '../../controllers/focus-restore.js';
import { FocusTrapController } from '../../controllers/focus-trap.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import { lockScroll } from '../../controllers/overlay/scroll-lock.js';
import { modalText } from './modal-i18n.js';
import { applyModalBrand } from './modal-brand.js';
import { modalStyles } from './modal-styles.js';

export type WarModalReason =
  | 'api'
  | 'escape'
  | 'backdrop'
  | 'close-button'
  | 'action'
  | 'submit'
  | 'timeout'
  | 'back'
  | 'swipe';

export interface WarModalMedia {
  src: string;
  alt: string;
  caption?: string;
  type?: 'image' | 'video';
}

export interface WarModalButton {
  value: string;
  label: string;
  variant?: 'primary' | 'secondary' | 'danger';
  /** Tooltip shown on hover and focus. */
  hint?: string;
  disabled?: boolean;
  /** Only emit `war-action`. */
  keepOpen?: boolean;
}

const severityIcons = {
  '': '',
  info: 'ℹ',
  success: '✓',
  warning: '⚠',
  danger: '✖',
};

/** Rejection of `result()` when the dialog is dismissed. */
export class WarModalDismissed extends Error {
  constructor(readonly reason: WarModalReason) {
    super(`Modal dismissed by ${reason}`);
    this.name = 'WarModalDismissed';
  }
}

export interface WarModalOpenChangeDetail {
  open: boolean;
  reason: WarModalReason;
  returnValue: string;
}

const openModals: WarModal[] = [];

const focusable =
  'button, a[href], input:not([type="hidden"]), select, textarea, [tabindex], [contenteditable="true"]';

/**
 * Modal dialog built on the native dialog element.
 *
 * @tag war-modal
 *
 * @slot - Body content.
 * @slot header - Extra header content.
 * @slot hero - Edge-to-edge media above the body.
 * @slot empty - Replaces the empty state text.
 * @slot invalid - Replaces the invalid state text.
 * @slot loading - Replaces the loading message.
 * @slot footer - Footer actions. An element with `data-war-close` closes the dialog.
 * @csspart dialog - Native dialog surface; `::part(dialog)::backdrop` styles the dimming.
 * @csspart header - Header region.
 * @csspart title - Title.
 * @csspart subtitle - Subtitle.
 * @csspart close - Close button.
 * @csspart body - Scrollable body.
 * @csspart footer - Footer region.
 * @csspart countdown - Auto-close countdown.
 * @csspart icon - Severity icon.
 * @csspart badge - Header badge.
 * @csspart hero - Hero media region.
 * @csspart overlay - Loading overlay.
 * @csspart errors - Error summary.
 * @csspart cue - Attention text.
 * @csspart alternative - Text alternative.
 * @csspart keys - Keyboard help.
 * @csspart button - Built-in footer button.
 * @csspart tooltip - Button tooltip.
 * @csspart spotlight - Highlight cut-out.
 * @csspart steps - Wizard progress.
 * @csspart media - Media viewer.
 * @csspart frame - External content frame.
 * @csspart failure - Error state.
 * @csspart discard - Unsaved changes question.
 * @csspart confirm-text - Type-to-confirm field.
 * @csspart remember - Do-not-show-again option.
 * @csspart state - Empty or invalid data state.
 * @csspart move - Keyboard move handle.
 * @csspart resize - Resize handle.
 * @csspart minimize - Minimise button.
 * @csspart maximize - Maximise button.
 * @fires {CustomEvent<WarModalOpenChangeDetail>} war-open-change - The user or the API asked to change the open state.
 * @fires {CustomEvent<{locale: string}>} war-locale-change - The `locale` changed.
 * @fires {CustomEvent<object>} war-before-open - Cancelable; fired by `show()`.
 * @fires {CustomEvent<object>} war-after-open - The dialog is shown.
 * @fires {CustomEvent<object>} war-after-close - The dialog is hidden.
 * @fires {CustomEvent<{error: unknown}>} war-error - A loader or confirm handler failed.
 * @fires {CustomEvent<{data: unknown}>} war-message - A trusted message from the frame.
 * @fires {CustomEvent<{value: string}>} war-action - Cancelable; a built-in button or shortcut ran.
 * @fires {CustomEvent<{message: string}>} war-diagnostic - A configuration problem was found.
 * @fires {CustomEvent<WarModalOpenChangeDetail>} war-close-request - Cancelable; fired before a dismissal.
 */
export class WarModal extends WarElement {
  static override styles = [WarElement.styles, modalStyles];

  static override properties = {
    open: { type: Boolean, reflect: true },
    controlled: { type: Boolean },
    heading: { type: String },
    subtitle: { type: String },
    label: { type: String },
    kind: { type: String },
    size: { type: String },
    footerLayout: { type: String, attribute: 'footer-layout' },
    noEscape: { type: Boolean, attribute: 'no-escape' },
    noBackdropClose: { type: Boolean, attribute: 'no-backdrop-close' },
    hideClose: { type: Boolean, attribute: 'hide-close' },
    closeLabel: { type: String, attribute: 'close-label' },
    initialFocus: { type: String, attribute: 'initial-focus' },
    theme: { type: String },
    nonModal: { type: Boolean, attribute: 'non-modal' },
    busy: { type: Boolean, reflect: true },
    backdropVariant: { type: String, attribute: 'backdrop-variant' },
    backdropOpacity: { type: Number, attribute: 'backdrop-opacity' },
    noScrollLock: { type: Boolean, attribute: 'no-scroll-lock' },
    maxDepth: { type: Number, attribute: 'max-depth' },
    transition: { type: String },
    duration: { type: Number },
    originElement: { attribute: false },
    container: { type: String },
    returnTo: { type: String, attribute: 'return-to' },
    autoClose: { type: Number, attribute: 'auto-close' },
    noPauseOnHover: { type: Boolean, attribute: 'no-pause-on-hover' },
    route: { type: String },
    closeOnBack: { type: Boolean, attribute: 'close-on-back' },
    placement: { type: String },
    offset: { type: String },
    width: { type: String },
    maxHeight: { type: String, attribute: 'max-height' },
    fullscreen: { type: Boolean },
    fullscreenBelow: { type: Number, attribute: 'fullscreen-below' },
    variant: { type: String },
    edge: { type: String },
    noResponsive: { type: Boolean, attribute: 'no-responsive' },
    resizable: { type: Boolean },
    minWidth: { type: Number, attribute: 'min-width' },
    minHeight: { type: Number, attribute: 'min-height' },
    movable: { type: Boolean },
    maximizable: { type: Boolean },
    minimizable: { type: Boolean },
    view: { type: String, reflect: true },
    padding: { type: String },
    flush: { type: Boolean },
    noSafeAreas: { type: Boolean, attribute: 'no-safe-areas' },
    noKeyboardAware: { type: Boolean, attribute: 'no-keyboard-aware' },
    persistKey: { type: String, attribute: 'persist-key' },
    noTrap: { type: Boolean, attribute: 'no-trap' },
    noRestoreFocus: { type: Boolean, attribute: 'no-restore-focus' },
    shortcuts: { attribute: false },
    announcements: { type: String },
    noFocusOnError: { type: Boolean, attribute: 'no-focus-on-error' },
    showKeys: { type: Boolean, attribute: 'show-keys' },
    severity: { type: String },
    icon: { type: String },
    buttons: { attribute: false },
    defaultAction: { type: String, attribute: 'default-action' },
    loading: { type: Boolean },
    loadingText: { type: String, attribute: 'loading-text' },
    heroHeight: { type: String, attribute: 'hero-height' },
    elevation: { type: Number },
    dividers: { type: Boolean },
    spotlight: { type: String },
    spotlightPadding: { type: Number, attribute: 'spotlight-padding' },
    headerBadge: { type: String, attribute: 'header-badge' },
    noSticky: { type: Boolean, attribute: 'no-sticky' },
    attentionEffect: { type: String, attribute: 'attention-effect' },
    description: { type: String },
    textAlternative: { type: String, attribute: 'text-alternative' },
    motion: { type: String },
    mode: { type: String },
    layout: { type: String },
    dangerLevel: { type: String, attribute: 'danger-level' },
    confirmText: { type: String, attribute: 'confirm-text' },
    dirty: { type: Boolean },
    guard: { attribute: false },
    steps: { attribute: false },
    step: { type: Number },
    media: { attribute: false },
    mediaIndex: { type: Number, attribute: 'media-index' },
    template: { attribute: false },
    data: { attribute: false },
    loader: { attribute: false },
    keepAlive: { type: Boolean, attribute: 'keep-alive' },
    onConfirm: { attribute: false },
    resetOnClose: { type: Boolean, attribute: 'reset-on-close' },
    frameSrc: { type: String, attribute: 'frame-src' },
    frameSandbox: { type: String, attribute: 'frame-sandbox' },
    frameOrigin: { type: String, attribute: 'frame-origin' },
    printLayout: { type: String, attribute: 'print-layout' },
    dontShowAgain: { type: Boolean, attribute: 'dont-show-again' },
    dismissDays: { type: Number, attribute: 'dismiss-days' },
    storage: { attribute: false },
    density: { type: String },
    brand: { type: String },
    palette: { type: String },
    fontScale: { type: Number, attribute: 'font-scale' },
    writingMode: { type: String, attribute: 'writing-mode' },
    locale: { type: String },
    messages: { attribute: false },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale' },
    numberingSystem: { type: String, attribute: 'numbering-system' },
    lazyParts: { type: Boolean, attribute: 'lazy-parts' },
    empty: { type: Boolean },
    emptyContent: { type: String, attribute: 'empty-content' },
    invalid: { type: Boolean },
    compactBelow: { type: Number, attribute: 'compact-below' },
    testId: { type: String, attribute: 'test-id' },
    clock: { attribute: false },
  };

  /** Whether the dialog is shown. */
  declare open: boolean;
  /** The host application owns `open`; dismissals only emit `war-open-change`. */
  declare controlled: boolean;
  /** Visible title; names the dialog. */
  declare heading: string;
  /** Secondary text; describes the dialog. */
  declare subtitle: string;
  /** Accessible name when there is no visible title. */
  declare label: string;
  /** Dialog role preset. */
  declare kind: 'dialog' | 'alertdialog';
  /** Width preset. `--war-modal-width` overrides it. */
  declare size: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  /** Footer button arrangement. */
  declare footerLayout: 'end' | 'start' | 'between' | 'stacked';
  /** Do not dismiss with Escape. */
  declare noEscape: boolean;
  /** Do not dismiss with a backdrop click. */
  declare noBackdropClose: boolean;
  /** Hide the header close button. */
  declare hideClose: boolean;
  /** Accessible name of the close button. */
  declare closeLabel: string;
  /** CSS selector, inside the content, of the element focused on open. */
  declare initialFocus: string;
  /** Local theme. `auto` follows the page. */
  declare theme: 'light' | 'dark' | 'auto' | 'high-contrast';
  /** Leave the page usable: no backdrop, focus trap or scroll lock. */
  declare nonModal: boolean;
  /** A task is running: dismissals are refused. */
  declare busy: boolean;
  /** Backdrop style. */
  declare backdropVariant: 'dim' | 'blur' | 'solid' | 'none';
  /** Backdrop dimming from 0 to 1. */
  declare backdropOpacity: number;
  /** Keep the page scrollable while open. */
  declare noScrollLock: boolean;
  /** Refuse to open above this many open modals; 0 means no limit. */
  declare maxDepth: number;
  /** Opening animation. */
  declare transition: 'fade' | 'zoom' | 'slide' | 'none';
  /** Animation length in milliseconds. */
  declare duration: number;
  /** Element the opening animation grows from. */
  declare originElement: HTMLElement | null;
  /** CSS selector of the element the modal is moved into while open. */
  declare container: string;
  /** CSS selector focused on close when the opener is gone. */
  declare returnTo: string;
  /** Milliseconds until the dialog closes itself; 0 disables it. */
  declare autoClose: number;
  /** Keep the countdown running while hovered or focused. */
  declare noPauseOnHover: boolean;
  /** Hash path tied to the open state, for example `orders/42`. */
  declare route: string;
  /** The browser back action closes the dialog. */
  declare closeOnBack: boolean;
  /** Position of the dialog. */
  declare placement: 'center' | 'top' | 'bottom' | 'start' | 'end';
  /** Distance from the edge, as a CSS length. */
  declare offset: string;
  /** Custom width, as a CSS length. */
  declare width: string;
  /** Custom height limit, as a CSS length. */
  declare maxHeight: string;
  /** Fill the viewport. */
  declare fullscreen: boolean;
  /** Fill the viewport when it is narrower than this many pixels. */
  declare fullscreenBelow: number;
  /** Surface type. */
  declare variant: 'dialog' | 'drawer' | 'sheet';
  /** Edge of a drawer or sheet. */
  declare edge: 'start' | 'end' | 'top' | 'bottom';
  /** Do not dock to the bottom on narrow screens. */
  declare noResponsive: boolean;
  /** Allow resizing by pointer or arrow keys. */
  declare resizable: boolean;
  /** Smallest width in pixels when resizing. */
  declare minWidth: number;
  /** Smallest height in pixels when resizing. */
  declare minHeight: number;
  /** Allow moving by dragging the header or with arrow keys. */
  declare movable: boolean;
  /** Show a maximise button. */
  declare maximizable: boolean;
  /** Show a minimise button. */
  declare minimizable: boolean;
  /** Window state. */
  declare view: 'normal' | 'minimized' | 'maximized';
  /** Region padding, as a CSS length. */
  declare padding: string;
  /** Remove the body padding. */
  declare flush: boolean;
  /** Ignore device safe areas. */
  declare noSafeAreas: boolean;
  /** Ignore the on-screen keyboard. */
  declare noKeyboardAware: boolean;
  /** Storage key for size and dismissal memory. */
  declare persistKey: string;
  /** Let Tab leave the dialog. */
  declare noTrap: boolean;
  /** Do not move focus back to the opener. */
  declare noRestoreFocus: boolean;
  /** Keys (`ctrl+s`, `alt+n`) mapped to an action value; scoped to the dialog. */
  declare shortcuts: Record<string, string>;
  /** Screen-reader announcement level for open, close and changes. */
  declare announcements: 'off' | 'polite' | 'assertive';
  /** Do not move focus to the first invalid field. */
  declare noFocusOnError: boolean;
  /** Show the keyboard help line. */
  declare showKeys: boolean;
  /** Status style; adds an icon and picks the alert role. */
  declare severity: '' | 'info' | 'success' | 'warning' | 'danger';
  /** Icon text; defaults to the severity glyph. */
  declare icon: string;
  /** Built-in footer buttons, in display order. */
  declare buttons: WarModalButton[];
  /** Value of the button Enter activates. */
  declare defaultAction: string;
  /** Show a blocking loading overlay. */
  declare loading: boolean;
  /** Message of the loading overlay. */
  declare loadingText: string;
  /** Height of the `hero` slot, as a CSS length. */
  declare heroHeight: string;
  /** Shadow depth from 0 to 3. */
  declare elevation: number;
  /** Line between header and body. */
  declare dividers: boolean;
  /** CSS selector of a page element highlighted through the backdrop. */
  declare spotlight: string;
  /** Pixels around the highlighted element. */
  declare spotlightPadding: number;
  /** Short counter or label next to the title. */
  declare headerBadge: string;
  /** Scroll header and footer with the content. */
  declare noSticky: boolean;
  /** Effect used by `attention()`. */
  declare attentionEffect: 'shake' | 'pulse' | 'outline';
  /** Accessible description of the content and its actions. */
  declare description: string;
  /** Visible plain-text alternative of rich content. */
  declare textAlternative: string;
  /** Animation preference; `auto` follows the system. */
  declare motion: 'auto' | 'reduce' | 'full';
  /** `toast` and `banner` are non-blocking, stacked notices. */
  declare mode: 'dialog' | 'toast' | 'banner';
  /** `consent` is a bottom-docked layout for grouped choices. */
  declare layout: 'default' | 'consent';
  /** Safeguard of destructive buttons: `type` requires typing `confirmText`. */
  declare dangerLevel: 'none' | 'type';
  /** Text the user must type when `dangerLevel` is `type`. */
  declare confirmText: string;
  /** There are unsaved changes; dismissals ask first. */
  declare dirty: boolean;
  /** Custom dismissal check; resolving `false` keeps the dialog open. */
  declare guard:
    ((reason: WarModalReason) => boolean | Promise<boolean>) | null;
  /** Wizard step labels; content goes in slots `step-0`, `step-1`, … */
  declare steps: string[];
  /** Current wizard step. */
  declare step: number;
  /** Images or videos shown as a viewer. */
  declare media: WarModalMedia[];
  /** Current media item. */
  declare mediaIndex: number;
  /** Renders body content from `data`. */
  declare template: ((data: unknown) => unknown) | null;
  /** Data passed to `template`. */
  declare data: unknown;
  /** Loads body content when first opened. */
  declare loader: (() => Promise<unknown>) | null;
  /** Keep loaded content after closing. */
  declare keepAlive: boolean;
  /** Runs before an action closes; may be async. `false` keeps it open. */
  declare onConfirm: ((value: string, modal: HTMLElement) => unknown) | null;
  /** Reset slotted forms on close. */
  declare resetOnClose: boolean;
  /** Address of sandboxed external content. */
  declare frameSrc: string;
  /** Sandbox flags of the frame. */
  declare frameSandbox: string;
  /** Only messages from this origin are accepted. */
  declare frameOrigin: string;
  /** What `print()` includes. */
  declare printLayout: 'content' | 'full';
  /** Offer a "do not show again" checkbox (needs `persistKey`). */
  declare dontShowAgain: boolean;
  /** Days a saved dismissal lasts; 0 means forever. */
  declare dismissDays: number;
  /** Replacement for `localStorage`. */
  declare storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | null;
  /** Spacing and target scale, independent of `size`. */
  declare density: 'normal' | 'compact' | 'comfortable';
  /** Brand colour (`#rrggbb`) the dialog theme is built from. */
  declare brand: string;
  /** Categorical palette exposed as `--war-palette-N` inside the dialog. */
  declare palette: '' | 'categorical' | 'sequential' | 'diverging';
  /** Text size multiplier. */
  declare fontScale: number;
  /** Text flow for vertical scripts. */
  declare writingMode: '' | 'vertical-rl' | 'vertical-lr';
  /** BCP 47 locale of the built-in texts and numbers. */
  declare locale: string;
  /** Overrides of the built-in texts. */
  declare messages: Record<
    string,
    string | Partial<Record<Intl.LDMLPluralRule, string>>
  > | null;
  /** Expand and mark texts to find layout and translation problems. */
  declare pseudoLocale: boolean;
  /** Digits used in built-in texts, for example `arab`. */
  declare numberingSystem: string;
  /** Do not build the dialog contents until first opened. */
  declare lazyParts: boolean;
  /** Show the empty state instead of the content. */
  declare empty: boolean;
  /** Text of the empty state; slot `empty` replaces it. */
  declare emptyContent: string;
  /** Show the invalid data state instead of the content. */
  declare invalid: boolean;
  /** Mark the dialog compact when it is narrower than this many pixels. */
  declare compactBelow: number;
  /** Stable identifier for tests, reflected on the dialog. */
  declare testId: string;
  /** Replaces `Date.now` for deterministic tests. */
  declare clock: (() => number) | null;

  private readonly restorer = new FocusRestoreController(this);
  private readonly trap = new FocusTrapController(this, () => this.stops());
  private unlock?: () => void;
  private pressedBackdrop = false;
  private shownModal = true;
  private home?: Comment;
  private routed = false;
  private left = 0;
  private ticking?: ReturnType<typeof setInterval>;
  private held = false;
  private shift = { x: 0, y: 0 };
  private box?: { width: number; height: number };
  private narrow = false;
  private readonly handled = new WeakSet<Event>();
  private opened = false;
  private paused = false;
  private renders = 0;
  private renderTime = 0;
  private observer?: ResizeObserver;
  private log: { type: string; at: number }[] = [];
  private discarding = false;
  private typed = '';
  private zoom = 1;
  private loaded: { value: unknown } | undefined;
  private failure: unknown;
  private framed = false;
  private never = false;
  private stats: { opens: number; closes: Record<string, number> } = {
    opens: 0,
    closes: {},
  };
  private errors: { field: HTMLElement; message: string }[] = [];
  private cue = false;
  private tip = '';
  private changes: string[] = [];
  private inerted: Element[] = [];
  private readonly live = new LiveRegionController(this, { debounce: 100 });
  private readonly alerts = new LiveRegionController(this, {
    politeness: 'assertive',
    debounce: 100,
  });
  private waiting: {
    resolve: (value: string) => void;
    reject: (error: WarModalDismissed) => void;
  }[] = [];

  constructor() {
    super();
    this.addEventListener('input', this.onInput);
    this.addEventListener('keydown', this.onKeyDown);
    this.addEventListener('focusin', this.onFocusIn);
    this.open = false;
    this.controlled = false;
    this.heading = '';
    this.subtitle = '';
    this.label = '';
    this.kind = 'dialog';
    this.size = 'md';
    this.footerLayout = 'end';
    this.noEscape = false;
    this.noBackdropClose = false;
    this.hideClose = false;
    this.closeLabel = '';
    this.initialFocus = '';
    this.theme = 'auto';
    this.nonModal = false;
    this.busy = false;
    this.backdropVariant = 'dim';
    this.backdropOpacity = 0.5;
    this.noScrollLock = false;
    this.maxDepth = 0;
    this.transition = 'fade';
    this.duration = 160;
    this.originElement = null;
    this.container = '';
    this.returnTo = '';
    this.autoClose = 0;
    this.noPauseOnHover = false;
    this.route = '';
    this.closeOnBack = false;
    this.placement = 'center';
    this.offset = '';
    this.width = '';
    this.maxHeight = '';
    this.fullscreen = false;
    this.fullscreenBelow = 0;
    this.variant = 'dialog';
    this.edge = 'end';
    this.noResponsive = false;
    this.resizable = false;
    this.minWidth = 240;
    this.minHeight = 160;
    this.movable = false;
    this.maximizable = false;
    this.minimizable = false;
    this.view = 'normal';
    this.padding = '';
    this.flush = false;
    this.noSafeAreas = false;
    this.noKeyboardAware = false;
    this.persistKey = '';
    this.noTrap = false;
    this.noRestoreFocus = false;
    this.shortcuts = {};
    this.announcements = 'polite';
    this.noFocusOnError = false;
    this.showKeys = false;
    this.severity = '';
    this.icon = '';
    this.buttons = [];
    this.defaultAction = '';
    this.loading = false;
    this.loadingText = '';
    this.heroHeight = '';
    this.elevation = 0;
    this.dividers = false;
    this.spotlight = '';
    this.spotlightPadding = 8;
    this.headerBadge = '';
    this.noSticky = false;
    this.attentionEffect = 'shake';
    this.description = '';
    this.textAlternative = '';
    this.motion = 'auto';
    this.mode = 'dialog';
    this.layout = 'default';
    this.dangerLevel = 'none';
    this.confirmText = '';
    this.dirty = false;
    this.guard = null;
    this.steps = [];
    this.step = 0;
    this.media = [];
    this.mediaIndex = 0;
    this.template = null;
    this.data = undefined;
    this.loader = null;
    this.keepAlive = false;
    this.onConfirm = null;
    this.resetOnClose = false;
    this.frameSrc = '';
    this.frameSandbox = 'allow-scripts allow-forms';
    this.frameOrigin = '';
    this.printLayout = 'full';
    this.dontShowAgain = false;
    this.dismissDays = 0;
    this.storage = null;
    this.density = 'normal';
    this.brand = '';
    this.palette = '';
    this.fontScale = 1;
    this.writingMode = '';
    this.locale = '';
    this.messages = null;
    this.pseudoLocale = false;
    this.numberingSystem = '';
    this.lazyParts = false;
    this.empty = false;
    this.emptyContent = '';
    this.invalid = false;
    this.compactBelow = 0;
    this.testId = '';
    this.clock = null;
    this.addEventListener('invalid', this.onInvalid, true);
    this.addEventListener('submit', this.onSubmit);
    this.addEventListener('click', this.onAction);
  }

  /** Opens the dialog. */
  show(): void {
    if (this.open || this.suppressed()) return;
    if (!this.emit('before-open', {}, { cancelable: true })) return;
    this.open = true;
    this.announce(true, 'api', '');
  }

  /** Closes the dialog without asking for confirmation. */
  close(returnValue = ''): void {
    if (!this.open) return;
    this.open = false;
    this.announce(false, 'api', returnValue);
  }

  /** Alias of `close()`. */
  hide(returnValue = ''): void {
    this.close(returnValue);
  }

  /**
   * Opens the dialog and resolves with the value of the action or submit that
   * closed it. Dismissals and API closes without a value reject.
   */
  result(): Promise<string> {
    const promise = new Promise<string>((resolve, reject) => {
      this.waiting.push({ resolve, reject });
    });
    this.show();
    return promise;
  }

  /** Adds time to a running auto-close countdown. */
  extend(milliseconds = this.autoClose): void {
    if (!this.ticking) return;
    this.left += milliseconds;
    this.requestUpdate();
  }

  /** Restores the original position and size. */
  resetPosition(): void {
    this.shift = { x: 0, y: 0 };
    this.box = undefined;
    this.store('size', null);
    this.requestUpdate();
  }

  private store(name: string, value?: string | null): string | null {
    if (!this.persistKey) return null;
    const key = `war-modal:${this.persistKey}:${name}`;
    try {
      const storage =
        this.storage ?? this.ownerDocument.defaultView?.localStorage;
      if (value === undefined) return storage?.getItem(key) ?? null;
      if (value === null) storage?.removeItem(key);
      else storage?.setItem(key, value);
    } catch {
      // Storage can be unavailable (privacy modes, sandboxed frames).
    }
    return null;
  }

  private announce(
    open: boolean,
    reason: WarModalReason,
    returnValue: string,
  ): void {
    this.emit<WarModalOpenChangeDetail>('open-change', {
      open,
      reason,
      returnValue,
    });
    const name = this.heading || this.label;
    this.log = [
      ...this.log.slice(-49),
      { type: open ? 'open' : `close:${reason}`, at: this.now() },
    ];
    if (open) this.stats.opens++;
    else this.stats.closes[reason] = (this.stats.closes[reason] ?? 0) + 1;
    const change = this.text(open ? 'opened' : 'closed', { name });
    this.note(change);
    this.say(change);
    if (!open) {
      this.cue = false;
      this.errors = [];
      this.discarding = false;
      this.typed = '';
      this.failure = undefined;
      if (this.never) this.remember();
      if (this.resetOnClose)
        for (const form of this.querySelectorAll('form')) form.reset();
      this.settle(reason, returnValue);
    }
  }

  private settle(reason: WarModalReason, returnValue: string): void {
    const waiting = this.waiting.splice(0);
    const accepted = reason === 'action' || reason === 'submit' || returnValue;
    for (const one of waiting)
      if (accepted && returnValue !== 'cancel') one.resolve(returnValue);
      else one.reject(new WarModalDismissed(reason));
  }

  private dismiss(reason: WarModalReason, returnValue = ''): void {
    if (!this.open || this.busy) return;
    const keeping = reason !== 'action' && reason !== 'submit';
    if (this.guard && keeping) {
      void this.confirmDismiss(reason, returnValue);
      return;
    }
    if (this.dirty && keeping && !this.discarding) {
      this.discarding = true;
      this.requestUpdate();
      return;
    }
    this.finishDismiss(reason, returnValue);
  }

  private finishDismiss(reason: WarModalReason, returnValue: string): void {
    if (!this.open) return;
    const detail = { open: false, reason, returnValue };
    if (!this.emit('close-request', detail, { cancelable: true })) return;
    if (!this.controlled) this.open = false;
    this.announce(false, reason, returnValue);
  }

  private get passive(): boolean {
    return this.nonModal || this.mode !== 'dialog';
  }

  private get dialog(): HTMLDialogElement | null {
    return this.renderRoot.querySelector('dialog');
  }

  private stops(): HTMLElement[] {
    const found: HTMLElement[] = [];
    const visit = (node: Element): void => {
      if (node instanceof HTMLSlotElement) {
        for (const child of node.assignedElements({ flatten: true }))
          visit(child);
        return;
      }
      const delegates = node.shadowRoot?.delegatesFocus;
      if (node.matches(focusable) || delegates) found.push(node as HTMLElement);
      // Components such as war-button keep their control inside a shadow root.
      const inner = delegates ? undefined : node.shadowRoot;
      for (const child of (inner ?? node).children) visit(child);
    };
    const dialog = this.dialog;
    if (dialog) visit(dialog);
    return found;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const view = this.ownerDocument.defaultView;
    view?.addEventListener('message', this.onMessage);
    view?.addEventListener('popstate', this.onHistory);
    view?.addEventListener('hashchange', this.onHistory);
    view?.addEventListener('resize', this.onViewport);
    view?.visualViewport?.addEventListener('resize', this.onViewport);
    view?.visualViewport?.addEventListener('scroll', this.onViewport);
    if (this.hasUpdated) this.requestUpdate();
    else this.onHistory();
  }

  override disconnectedCallback(): void {
    const view = this.ownerDocument.defaultView;
    view?.removeEventListener('message', this.onMessage);
    view?.removeEventListener('popstate', this.onHistory);
    view?.removeEventListener('hashchange', this.onHistory);
    view?.removeEventListener('resize', this.onViewport);
    view?.visualViewport?.removeEventListener('resize', this.onViewport);
    view?.visualViewport?.removeEventListener('scroll', this.onViewport);
    this.hideDialog();
    super.disconnectedCallback();
  }

  protected override willUpdate(changed: PropertyValues): void {
    this.onViewport(false);
    this.renderTime = performance.now();
    if (this.open) this.opened = true;
    if (changed.has('locale') && changed.get('locale') !== undefined)
      this.emit('locale-change', { locale: this.locale });
    if (changed.has('brand')) this.applyBrand();
  }

  private applyBrand(): void {
    try {
      if (this.brand) applyModalBrand(this, { color: this.brand });
    } catch (error) {
      this.emit('error', { error });
    }
  }

  /**
   * Set through the CSSOM: a `style` attribute is blocked by a strict
   * Content Security Policy.
   */
  private applySurfaceStyle(): void {
    const dialog = this.renderRoot.querySelector('dialog');
    if (!dialog) return;
    const next = this.surfaceStyle();
    for (const name of this.surfaceNames)
      if (!(name in next)) dialog.style.removeProperty(name);
    for (const [name, value] of Object.entries(next))
      dialog.style.setProperty(name, value);
    this.surfaceNames = Object.keys(next);
  }

  private surfaceNames: string[] = [];

  protected override updated(): void {
    this.applySurfaceStyle();
    this.renders++;
    this.renderTime = performance.now() - this.renderTime;
    if (this.theme === 'light' || this.theme === 'dark')
      this.setAttribute('data-war-theme', this.theme);
    else this.removeAttribute('data-war-theme');
    if (this.unlock && this.shownModal === this.passive) this.hideDialog();
    if (this.open && !this.unlock) this.showDialog();
    else if (!this.open) {
      if (this.unlock) this.hideDialog();
      this.leavePortal();
    }
  }

  private enterPortal(): boolean {
    if (!this.container || this.home) return false;
    const target = this.ownerDocument.querySelector(this.container);
    if (!target || target === this.parentNode) return false;
    this.home = this.ownerDocument.createComment('war-modal');
    this.before(this.home);
    target.append(this);
    return true;
  }

  private leavePortal(): void {
    const home = this.home;
    if (!home) return;
    this.home = undefined;
    if (home.isConnected) home.replaceWith(this);
  }

  private showDialog(): void {
    if (this.enterPortal()) return;
    const dialog = this.dialog;
    if (!dialog || !this.isConnected) return;
    const others = openModals.filter((other) => other !== this);
    if (this.maxDepth > 0 && others.length >= this.maxDepth) {
      this.open = false;
      return;
    }
    openModals.push(this);
    this.dataset.depth = String(openModals.length);
    this.restorer.capture();
    if (!this.heading && !this.label)
      this.emit('diagnostic', { message: 'The modal has no accessible name' });
    releaseServerDialog(dialog);
    this.shownModal = !this.passive;
    if (this.shownModal && typeof dialog.showModal === 'function')
      dialog.showModal();
    else if (!this.shownModal && typeof dialog.show === 'function')
      dialog.show();
    else {
      dialog.setAttribute('open', '');
      if (this.shownModal) this.makeInert();
    }
    const release =
      this.shownModal && !this.noScrollLock ? this.lockPage() : () => undefined;
    this.unlock = release;
    this.restoreSize();
    this.observe(dialog);
    this.applyOrigin(dialog);
    this.enterRoute();
    if (this.mode !== 'dialog') {
      const above = openModals.filter(
        (other) => other !== this && other.mode === this.mode,
      );
      const used = above.reduce(
        (sum, other) => sum + (other.dialog?.offsetHeight || 80) + 8,
        0,
      );
      dialog.style.setProperty('--_stack', `${used}px`);
    }
    void this.load();
    this.emit('after-open', {});
    // Notices never steal focus.
    if (this.mode !== 'dialog') {
      this.startTimer();
      return;
    }
    const stops = this.stops();
    const target =
      (this.initialFocus
        ? this.querySelector<HTMLElement>(this.initialFocus)
        : null) ??
      this.querySelector<HTMLElement>('[autofocus]') ??
      stops.find((item) => item.getRootNode() !== this.shadowRoot) ??
      stops[0] ??
      dialog;
    target.focus();
    if (this.shownModal && !this.noTrap) this.trap.activate();
    // Started after the initial focus so that it does not pause the countdown.
    this.startTimer();
  }

  private lockPage(): () => void {
    const doc = this.ownerDocument;
    const root = doc.documentElement;
    const gutter = (doc.defaultView?.innerWidth ?? 0) - root.clientWidth;
    const padding = root.style.paddingRight;
    // Compensate the scrollbar so the page does not jump.
    if (gutter > 0 && root.clientWidth > 0 && !root.style.overflow)
      root.style.paddingRight = `${gutter}px`;
    const unlock = lockScroll(doc);
    return () => {
      unlock();
      if (!root.style.overflow) root.style.paddingRight = padding;
    };
  }

  private applyOrigin(dialog: HTMLElement): void {
    const from = this.originElement?.getBoundingClientRect();
    if (!from) {
      dialog.style.transformOrigin = '';
      return;
    }
    const to = dialog.getBoundingClientRect();
    dialog.style.transformOrigin = `${from.x + from.width / 2 - to.x}px ${from.y + from.height / 2 - to.y}px`;
  }

  private hideDialog(): void {
    if (!this.unlock) return;
    const index = openModals.indexOf(this);
    if (index >= 0) openModals.splice(index, 1);
    if (!this.keepAlive) this.loaded = undefined;
    delete this.dataset.depth;
    this.trap.deactivate();
    this.unlock();
    this.unlock = undefined;
    this.stopTimer();
    this.observer?.disconnect();
    const dialog = this.dialog;
    if (dialog?.open) {
      if (typeof dialog.close === 'function') dialog.close();
      else dialog.removeAttribute('open');
    }
    this.leaveRoute();
    for (const node of this.inerted) node.removeAttribute('inert');
    this.inerted = [];
    this.restorer.restore(
      this.returnTo
        ? (this.ownerDocument.querySelector<HTMLElement>(this.returnTo) ??
            undefined)
        : undefined,
      { restoreFocus: !this.noRestoreFocus && this.mode === 'dialog' },
    );
    this.emit('after-close', {});
  }

  private observe(dialog: HTMLElement): void {
    if (this.compactBelow <= 0 || typeof ResizeObserver !== 'function') return;
    this.observer = new ResizeObserver(([entry]) => {
      const width = entry?.contentRect.width ?? 0;
      // Hidden containers report zero and need no work.
      if (width) this.measure(width);
    });
    this.observer.observe(dialog);
  }

  /** Applies the compact layout for a measured width. */
  measure(width: number): void {
    this.dialog?.toggleAttribute('data-compact', width < this.compactBelow);
  }

  /** Fallback for engines without `showModal`: make siblings inert. */
  private makeInert(): void {
    let node: Element | null =
      this.renderRoot instanceof ShadowRoot ? this.renderRoot.host : null;
    while (node?.parentElement) {
      for (const sibling of node.parentElement.children)
        if (sibling !== node && !sibling.hasAttribute('inert')) {
          sibling.setAttribute('inert', '');
          this.inerted.push(sibling);
        }
      if (node.parentElement === this.ownerDocument.body) break;
      node = node.parentElement;
    }
  }

  private enterRoute(): void {
    const view = this.ownerDocument.defaultView;
    if (!view || (!this.route && !this.closeOnBack)) return;
    const hash = this.route ? `#${this.route}` : view.location.hash;
    if (this.route && view.location.hash === hash) return;
    view.history.pushState({ warModal: true }, '', hash || view.location.href);
    this.routed = true;
  }

  private leaveRoute(): void {
    const view = this.ownerDocument.defaultView;
    if (!view) return;
    if (this.routed) {
      this.routed = false;
      view.history.back();
    } else if (this.route && view.location.hash === `#${this.route}`)
      view.history.replaceState(null, '', view.location.pathname);
  }

  private readonly onHistory = (): void => {
    const view = this.ownerDocument.defaultView;
    if (!view || (!this.route && !this.closeOnBack)) return;
    const matches = this.route
      ? view.location.hash === `#${this.route}`
      : false;
    if (matches) this.show();
    else if (this.open && this.unlock) {
      this.routed = false;
      this.dismiss('back');
      if (this.open) this.enterRoute();
    }
  };

  private readonly onViewport = (update: boolean | Event = true): void => {
    const view = this.ownerDocument.defaultView;
    if (!view) return;
    this.narrow =
      this.fullscreenBelow > 0 && view.innerWidth < this.fullscreenBelow;
    const visible = view.visualViewport?.height;
    if (!this.noKeyboardAware && this.unlock && visible) {
      const offset = view.visualViewport?.offsetTop ?? 0;
      const covered = Math.max(0, view.innerHeight - visible - offset);
      if (this.dialog) {
        const keyboard = covered > 80;
        this.dialog.style.marginBottom = keyboard ? `${covered}px` : '';
        // A tall dialog scrolls inside what the keyboard leaves visible.
        this.dialog.style.maxHeight = keyboard
          ? `calc(${visible}px - env(safe-area-inset-top, 0px) - 1rem)`
          : '';
      }
    }
    if (update !== false) this.requestUpdate();
  };

  private startTimer(): void {
    this.stopTimer();
    if (this.autoClose <= 0) return;
    this.left = this.autoClose;
    this.ticking = setInterval(() => {
      if (
        this.held ||
        this.paused ||
        this.ownerDocument.visibilityState === 'hidden'
      )
        return;
      this.left -= 250;
      if (this.left <= 0) {
        this.stopTimer();
        this.dismiss('timeout');
      } else this.requestUpdate();
    }, 250);
    this.requestUpdate();
  }

  private stopTimer(): void {
    clearInterval(this.ticking);
    this.ticking = undefined;
    this.held = false;
  }

  private hold(value: boolean): void {
    if (!this.noPauseOnHover) this.held = value;
  }

  private restoreSize(): void {
    const saved = this.store('size');
    if (!saved) return;
    const [width, height] = saved.split('x').map(Number);
    if (width && height) {
      this.box = { width, height };
      this.requestUpdate();
    }
  }

  /** Draws attention to the open dialog with motion and a text cue. */
  attention(): void {
    if (!this.dialog) return;
    this.dialog.dataset.attention = '';
    void this.dialog.offsetWidth;
    this.dialog.dataset.attention = this.attentionEffect;
    this.cue = true;
    this.say(this.text('attention'));
    this.requestUpdate();
  }

  /** Announces a message to screen readers, honouring `announcements`. */
  say(message: string): void {
    if (this.announcements === 'off') return;
    (this.announcements === 'assertive' ? this.alerts : this.live).announce(
      message,
    );
  }

  /** Moves focus to the preferred element inside the dialog. */
  override focus(options?: FocusOptions): void {
    const stops = this.stops();
    (
      stops.find((item) => item.getRootNode() !== this.shadowRoot) ??
      stops[0] ??
      this.dialog
    )?.focus(options);
  }

  /** Keys handled by the dialog and what they do. */
  keymap(): Record<string, string> {
    return {
      Escape: this.noEscape ? 'nothing' : 'close',
      Tab: 'next control',
      'Shift+Tab': 'previous control',
      ...(this.defaultAction ? { Enter: this.defaultAction } : {}),
      ...(this.movable || this.resizable
        ? { Arrows: 'move or resize on the handle' }
        : {}),
      ...this.shortcuts,
    };
  }

  /** Plain-text summary matching what is visible. */
  describe(): string {
    const actions = [
      ...this.buttons.map((button) => button.label),
      ...[...this.querySelectorAll(':scope > [slot="footer"]')].map(
        (node) => node.textContent?.trim() ?? '',
      ),
    ].filter(Boolean);
    const body = [...this.childNodes]
      .filter((node) => !(node instanceof Element && node.slot))
      .map((node) => node.textContent?.trim())
      .filter(Boolean)
      .join(' ');
    return [
      this.heading || this.label,
      this.subtitle,
      this.textAlternative || body,
      actions.length ? `Actions: ${actions.join(', ')}` : '',
    ]
      .filter(Boolean)
      .join('. ');
  }

  /** Recent open, close and content changes, oldest first. */
  describeChanges(): string[] {
    return [...this.changes];
  }

  private note(change: string): void {
    this.changes = [...this.changes.slice(-19), change];
  }

  private now(): number {
    return this.clock?.() ?? Date.now();
  }

  /** Recent lifecycle events with their time, oldest first. */
  eventLog(): { type: string; at: number }[] {
    return [...this.log];
  }

  /** Local rendering diagnostics; nothing is sent. */
  diagnostics() {
    return {
      renders: this.renders,
      lastRenderMs: this.renderTime,
      budgetMs: 16,
      warnings: [
        ...(this.heading || this.label ? [] : ['missing accessible name']),
        ...(this.renderTime > 16 ? ['render over budget'] : []),
      ],
    };
  }

  /** Applies several properties in one render. */
  refresh(patch: Partial<WarModal>): Promise<boolean> {
    Object.assign(this, patch);
    return this.updateComplete;
  }

  /** Stops the countdown and animations until `resume()`. */
  pause(): void {
    this.paused = true;
    this.requestUpdate();
  }

  /** Continues after `pause()`. */
  resume(): void {
    this.paused = false;
    this.requestUpdate();
  }

  /** Closes, releases every listener and removes the element. */
  destroy(): void {
    this.open = false;
    this.settle('api', '');
    this.remove();
    this.leavePortal();
    this.home = undefined;
    this.remove();
  }

  /** True while a saved "do not show again" is still valid. */
  suppressed(): boolean {
    const until = this.store('dismissed');
    return until !== null && (until === '0' || Number(until) > this.now());
  }

  /** Saves the dismissal so `show()` does nothing until it expires. */
  remember(): void {
    this.store(
      'dismissed',
      this.dismissDays > 0
        ? String(this.now() + this.dismissDays * 86400000)
        : '0',
    );
  }

  /** Clears a saved dismissal. */
  forget(): void {
    this.store('dismissed', null);
    this.never = false;
  }

  /** Local counters of opens and closes by reason. Nothing is sent anywhere. */
  getStats(): { opens: number; closes: Record<string, number> } {
    return { opens: this.stats.opens, closes: { ...this.stats.closes } };
  }

  /** Clears the counters. */
  resetStats(): void {
    this.stats = { opens: 0, closes: {} };
  }

  /** Snapshot of the visible state, for tests and debugging. */
  getState() {
    return {
      open: this.open,
      busy: this.busy,
      loading: this.loading,
      dirty: this.dirty,
      view: this.view,
      step: this.step,
      mediaIndex: this.mediaIndex,
      depth: Number(this.dataset.depth ?? 0),
      errors: this.errors.map((error) => error.message),
      failed: this.failure !== undefined,
    };
  }

  /** Validates the current wizard step and advances; false when blocked. */
  next(): boolean {
    const fields = this.querySelectorAll<HTMLInputElement>(
      `:scope > [slot="step-${this.step}"] :is(input, select, textarea)`,
    );
    for (const field of fields) if (!field.reportValidity()) return false;
    if (this.step >= this.steps.length - 1) {
      this.activate('finish');
      return true;
    }
    this.step++;
    this.errors = [];
    this.say(
      this.text('step', { step: this.step + 1, total: this.steps.length }),
    );
    return true;
  }

  /** Goes to the previous wizard step. */
  back(): void {
    if (this.step > 0) this.step--;
  }

  /** Shows another media item, wrapping around. */
  showMedia(index: number): void {
    const total = this.media.length;
    if (!total) return;
    this.mediaIndex = (index + total) % total;
    this.zoom = 1;
    this.requestUpdate();
  }

  private zoomBy(delta: number): void {
    this.zoom = Math.min(4, Math.max(0.5, this.zoom + delta));
    this.requestUpdate();
  }

  /** Builds the printable copy: content without any controls. */
  printableContent(): HTMLElement {
    const doc = this.ownerDocument;
    const root = doc.createElement('article');
    if (this.printLayout === 'full') {
      const title = doc.createElement('h1');
      title.textContent = this.heading;
      const subtitle = doc.createElement('p');
      subtitle.textContent = this.subtitle;
      root.append(title, subtitle);
    }
    for (const node of this.childNodes) {
      if (node instanceof Element && node.slot === 'footer') continue;
      root.append(node.cloneNode(true));
    }
    for (const control of root.querySelectorAll('button')) control.remove();
    return root;
  }

  /** Prints the dialog content in an isolated frame. */
  print(): void {
    const doc = this.ownerDocument;
    const frame = doc.createElement('iframe');
    frame.setAttribute('aria-hidden', 'true');
    frame.style.cssText = 'position:fixed;width:0;height:0;border:0';
    doc.body.append(frame);
    const view = frame.contentWindow;
    if (view) {
      view.document.body.append(
        view.document.importNode(this.printableContent(), true),
      );
      view.print();
    }
    frame.remove();
  }

  /** Runs the `loader` again after a failure. */
  async retry(): Promise<void> {
    this.failure = undefined;
    this.loaded = undefined;
    await this.load();
  }

  private fail(error: unknown): void {
    this.failure = error;
    this.emit('error', { error });
    this.requestUpdate();
  }

  private async load(): Promise<void> {
    if (!this.loader || this.loaded) return;
    const slot = { value: undefined as unknown };
    this.loaded = slot;
    this.loading = true;
    try {
      slot.value = await this.loader();
    } catch (error) {
      this.loaded = undefined;
      this.fail(error);
    } finally {
      this.loading = false;
      this.requestUpdate();
    }
  }

  private readonly onMessage = (event: MessageEvent): void => {
    const frame = this.renderRoot.querySelector('iframe');
    if (!frame || event.source !== frame.contentWindow) return;
    if (!this.frameOrigin || event.origin !== this.frameOrigin) return;
    this.emit('message', { data: event.data as unknown });
    const data = event.data as { type?: string; value?: unknown } | null;
    if (data?.type === 'war-modal-close')
      this.dismiss('action', typeof data.value === 'string' ? data.value : '');
  };

  private async confirmDismiss(
    reason: WarModalReason,
    returnValue: string,
  ): Promise<void> {
    if (await this.guard!(reason)) this.finishDismiss(reason, returnValue);
  }

  /** Runs the action of a button value, as a click would. */
  activate(value: string): void {
    if (this.busy || this.loading) return;
    const button = this.buttons.find((item) => item.value === value);
    if (button?.disabled) return;
    if (button?.variant === 'danger' && !this.confirmed()) return;
    const detail = { value };
    if (!this.emit('action', detail, { cancelable: true })) return;
    if (button?.keepOpen) return;
    if (!this.onConfirm || value === 'cancel') {
      this.dismiss('action', value);
      return;
    }
    void this.runConfirm(value);
  }

  private async runConfirm(value: string): Promise<void> {
    this.failure = undefined;
    this.busy = true;
    let keep = false;
    try {
      const outcome = this.onConfirm!(value, this);
      keep =
        (outcome instanceof Promise
          ? ((await outcome) as unknown)
          : outcome) === false;
    } catch (error) {
      this.fail(error);
      keep = true;
    }
    this.busy = false;
    // The work is done, so unsaved-change guards no longer apply.
    if (!keep) this.finishDismiss('action', value);
  }

  private confirmed(): boolean {
    return this.dangerLevel !== 'type' || this.typed === this.confirmText;
  }

  /** Moves the dialog by a number of pixels, kept within the viewport. */
  moveBy(x: number, y: number): void {
    const view = this.ownerDocument.defaultView;
    const limitX = (view?.innerWidth ?? 1024) / 2;
    const limitY = (view?.innerHeight ?? 768) / 2;
    const clamp = (value: number, limit: number) =>
      Math.max(-limit, Math.min(limit, value));
    this.shift = {
      x: clamp(this.shift.x + x, limitX),
      y: clamp(this.shift.y + y, limitY),
    };
    this.requestUpdate();
  }

  /** Changes the size by a number of pixels, respecting the minimum size. */
  resizeBy(width: number, height: number): void {
    const rect = this.dialog?.getBoundingClientRect();
    const base = this.box ?? {
      width: rect?.width || this.minWidth,
      height: rect?.height || this.minHeight,
    };
    this.box = {
      width: Math.max(this.minWidth, base.width + width),
      height: Math.max(this.minHeight, base.height + height),
    };
    this.store('size', `${this.box.width}x${this.box.height}`);
    this.requestUpdate();
  }

  private drag(
    event: PointerEvent,
    apply: (x: number, y: number) => void,
  ): void {
    const target = event.target as HTMLElement;
    if (event.button > 0 || target.closest('button:not(.resize)')) return;
    const doc = this.ownerDocument;
    let { clientX, clientY } = event;
    const move = (next: PointerEvent) => {
      apply(next.clientX - clientX, next.clientY - clientY);
      ({ clientX, clientY } = next);
    };
    const stop = () => {
      doc.removeEventListener('pointermove', move);
      doc.removeEventListener('pointerup', stop);
    };
    doc.addEventListener('pointermove', move);
    doc.addEventListener('pointerup', stop);
  }

  private arrows(
    event: KeyboardEvent,
    apply: (x: number, y: number) => void,
  ): void {
    const delta: Record<string, [number, number]> = {
      ArrowLeft: [-16, 0],
      ArrowRight: [16, 0],
      ArrowUp: [0, -16],
      ArrowDown: [0, 16],
    };
    const step = delta[event.key];
    if (!step) return;
    event.preventDefault();
    apply(...step);
  }

  private swipeStart(event: PointerEvent): void {
    if (this.variant !== 'sheet') return;
    const start = event.clientY;
    const doc = this.ownerDocument;
    const end = (next: PointerEvent) => {
      const travel = (next.clientY - start) * (this.edge === 'top' ? -1 : 1);
      if (travel > 80) this.dismiss('swipe');
    };
    doc.addEventListener('pointerup', end, { once: true });
  }

  private readonly onKeyDown = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || this.handled.has(event)) return;
    this.handled.add(event);
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      if (this.tip) {
        this.tip = '';
        this.requestUpdate();
      } else if (!this.noEscape) this.dismiss('escape');
      return;
    }
    if (this.runShortcut(event) || this.rove(event)) return;
    if (
      this.media.length &&
      (event.key === 'ArrowLeft' || event.key === 'ArrowRight')
    ) {
      const forward =
        (event.key === 'ArrowRight') !== (this.direction === 'rtl');
      this.showMedia(this.mediaIndex + (forward ? 1 : -1));
      return;
    }
    const origin = event.composedPath()[0] as HTMLElement;
    if (
      event.key === 'Enter' &&
      this.defaultAction &&
      !origin.matches?.('button, a, textarea, [contenteditable="true"]')
    ) {
      const button = this.buttons.find((b) => b.value === this.defaultAction);
      // Destructive actions are never run implicitly.
      if (button?.variant === 'danger') return;
      event.preventDefault();
      this.activate(this.defaultAction);
    }
  };

  private runShortcut(event: KeyboardEvent): boolean {
    const combo = [
      event.ctrlKey || event.metaKey ? 'ctrl' : '',
      event.altKey ? 'alt' : '',
      event.shiftKey ? 'shift' : '',
      event.key.toLowerCase(),
    ]
      .filter(Boolean)
      .join('+');
    const value = this.shortcuts[combo];
    if (!value) return false;
    event.preventDefault();
    event.stopPropagation();
    this.activate(value);
    return true;
  }

  /** Arrow keys move inside a `data-war-group` container. */
  private rove(event: KeyboardEvent): boolean {
    const step = ['ArrowRight', 'ArrowDown'].includes(event.key)
      ? 1
      : ['ArrowLeft', 'ArrowUp'].includes(event.key)
        ? -1
        : 0;
    const origin = event.composedPath()[0] as HTMLElement;
    const group = origin.closest?.('[data-war-group]');
    if (!step || !group) return false;
    const items = [...group.querySelectorAll<HTMLElement>(focusable)].filter(
      (item) => !item.closest('[hidden]') && !item.hasAttribute('disabled'),
    );
    const flip =
      this.direction === 'rtl' &&
      (event.key === 'ArrowLeft' || event.key === 'ArrowRight');
    const next =
      (items.indexOf(origin) + (flip ? -step : step) + items.length) %
      items.length;
    event.preventDefault();
    items[next]?.focus();
    return true;
  }

  private readonly onInvalid = (event: Event): void => {
    const field = event.target as HTMLInputElement;
    if (this.errors.some((error) => error.field === field)) return;
    const first = !this.errors.length;
    const label = field.labels?.[0]?.textContent?.trim() || field.name;
    this.errors = [
      ...this.errors,
      { field, message: `${label}: ${field.validationMessage}` },
    ];
    if (first) {
      queueMicrotask(() => {
        this.say(this.text('errors', { count: this.errors.length }));
        if (!this.noFocusOnError) this.errors[0]?.field.focus();
        this.requestUpdate();
      });
    }
  };

  private readonly onFocusIn = (event: Event): void => {
    this.hold(true);
    const origin = event.composedPath()[0] as HTMLElement;
    origin.scrollIntoView?.({ block: 'nearest' });
  };

  private readonly onInput = (event: Event): void => {
    const field = event.target as HTMLInputElement;
    if (!this.errors.some((error) => error.field === field)) return;
    if (field.validity.valid) {
      this.errors = this.errors.filter((error) => error.field !== field);
      this.requestUpdate();
    }
  };

  private readonly onCancel = (event: Event): void => {
    if (event.target !== this.dialog) return;
    event.preventDefault();
    if (!this.noEscape) this.dismiss('escape');
  };

  private readonly onNativeClose = (): void => {
    // The browser may force-close a dialog; put it back if the state says open.
    const dialog = this.dialog;
    if (this.open && this.unlock && dialog && !dialog.open) dialog.showModal();
  };

  /** The backdrop belongs to the dialog box; hovering it must not pause. */
  private readonly onPointer = (event: Event): void => {
    const { clientX: x, clientY: y } = event as PointerEvent;
    const box = this.dialog?.getBoundingClientRect();
    this.hold(
      x === undefined ||
        !box ||
        (x >= box.left && x <= box.right && y >= box.top && y <= box.bottom),
    );
  };

  private readonly onPointerDown = (event: Event): void => {
    this.pressedBackdrop = event.target === this.dialog;
  };

  private readonly onBackdropClick = (event: Event): void => {
    const outside = this.pressedBackdrop && event.target === this.dialog;
    this.pressedBackdrop = false;
    if (outside && !this.noBackdropClose) this.dismiss('backdrop');
  };

  private readonly onSubmit = (event: Event): void => {
    const form = event.target as HTMLFormElement;
    if (form.getAttribute('method') !== 'dialog' || event.defaultPrevented)
      return;
    event.preventDefault();
    const submitter = (event as SubmitEvent).submitter as
      HTMLButtonElement | null | undefined;
    this.dismiss('submit', submitter?.value ?? '');
  };

  private readonly onAction = (event: Event): void => {
    for (const node of event.composedPath()) {
      if (node === this) return;
      if (node instanceof Element && node.hasAttribute('data-war-close')) {
        this.dismiss('action', node.getAttribute('data-war-close') ?? '');
        return;
      }
    }
  };

  private windowButton(
    state: 'minimized' | 'maximized',
    glyph: string,
  ): TemplateResult {
    const active = this.view === state;
    const key = active
      ? 'restore'
      : state === 'minimized'
        ? 'minimize'
        : 'maximize';
    return html`<button
      part=${state === 'minimized' ? 'minimize' : 'maximize'}
      type="button"
      aria-label=${this.text(key)}
      @click=${() => {
        this.view = active ? 'normal' : state;
      }}
    >
      <span aria-hidden="true">${active ? '❐' : glyph}</span>
    </button>`;
  }

  private text(key: string, values: Record<string, string | number> = {}) {
    return modalText(key, values, {
      locale: this.locale || this.closest('[lang]')?.getAttribute('lang') || '',
      messages: this.messages ?? undefined,
      pseudo: this.pseudoLocale,
      numberingSystem: this.numberingSystem,
    });
  }

  private renderHeader() {
    const draggable = this.movable && this.view !== 'maximized';
    return html`<header
      part="header"
      ?data-drag=${draggable}
      @pointerdown=${(event: PointerEvent) => {
        if (draggable) this.drag(event, (x, y) => this.moveBy(x, y));
        this.swipeStart(event);
      }}
    >
      ${
        this.severity || this.icon
          ? html`<span class="icon" part="icon" aria-hidden="true"
              >${this.icon || severityIcons[this.severity]}</span
            >`
          : nothing
      }
      ${
        this.severity ? html`<span class="sr">${this.severity}</span>` : nothing
      }
      <div class="titles">
        ${
          this.heading
            ? html`<h2 part="title" id="title" dir="auto">${this.heading}</h2>`
            : nothing
        }
        ${
          this.subtitle
            ? html`<p part="subtitle" id="subtitle">${this.subtitle}</p>`
            : nothing
        }
        <slot name="header"></slot>
      </div>
      ${
        this.headerBadge
          ? html`<span class="badge" part="badge">${this.headerBadge}</span>`
          : nothing
      }
      ${
        draggable
          ? html`<button
              part="move"
              type="button"
              aria-label=${this.text('move')}
              @keydown=${(event: KeyboardEvent) =>
                this.arrows(event, (x, y) => this.moveBy(x, y))}
              @dblclick=${() => this.resetPosition()}
            >
              <span aria-hidden="true">✥</span>
            </button>`
          : nothing
      }
      ${this.minimizable ? this.windowButton('minimized', '▁') : nothing}
      ${this.maximizable ? this.windowButton('maximized', '□') : nothing}
      ${
        this.hideClose
          ? nothing
          : html`<button
              part="close"
              type="button"
              aria-label=${this.closeLabel || this.text('close')}
              ?disabled=${this.busy}
              @click=${() => this.dismiss('close-button')}
            >
              <span aria-hidden="true">×</span>
            </button>`
      }
    </header>`;
  }

  private renderBody(): unknown {
    return html`${
      this.cue
        ? html`<div class="cue" part="cue">${this.text('attention')}</div>`
        : nothing
    }
    ${
      this.errors.length
        ? html`<div class="errors" part="errors" role="alert">
            <strong
              >${this.text('errors', { count: this.errors.length })}</strong
            >
            <ul>
              ${this.errors.map(
                (error) =>
                  html`<li>
                    <button type="button" @click=${() => error.field.focus()}>
                      ${error.message}
                    </button>
                  </li>`,
              )}
            </ul>
          </div>`
        : nothing
    }
    ${
      this.failure !== undefined
        ? html`<div class="failure" part="failure" role="alert">
            ${
              this.failure instanceof Error
                ? this.failure.message
                : this.text('failed')
            }
            ${
              this.loader
                ? html`<button type="button" @click=${() => this.retry()}>
                    ${this.text('retry')}
                  </button>`
                : nothing
            }
          </div>`
        : nothing
    }
    ${this.renderSteps()} ${this.renderMedia()}
    ${
      this.empty || this.invalid
        ? html`<div
            part="state"
            role=${this.invalid ? 'alert' : 'status'}
            data-state=${this.invalid ? 'invalid' : 'empty'}
          >
            <slot name=${this.invalid ? 'invalid' : 'empty'}
              >${
                this.invalid
                  ? this.text('invalid')
                  : this.emptyContent || this.text('empty')
              }</slot
            >
          </div>`
        : html`<slot></slot>`
    }
    ${this.template ? this.template(this.data) : nothing}
    ${this.loaded?.value ?? nothing} ${this.renderFrame()}
    ${
      this.textAlternative
        ? html`<p part="alternative">${this.textAlternative}</p>`
        : nothing
    }
    ${this.showKeys ? html`<p part="keys">${this.text('keys')}</p>` : nothing}`;
  }

  private renderFrame() {
    if (!this.frameSrc || !this.open) return nothing;
    return html`${
        this.framed
          ? nothing
          : html`<p role="status">${this.text('loading')}</p>`
      }<iframe
        part="frame"
        title=${this.heading || this.label}
        sandbox=${this.frameSandbox}
        src=${this.frameSrc}
        @load=${() => {
          this.framed = true;
          this.requestUpdate();
        }}
      ></iframe>`;
  }

  private renderSteps() {
    if (!this.steps.length) return nothing;
    return html`<ol part="steps">
        ${this.steps.map(
          (label, index) =>
            html`<li aria-current=${index === this.step ? 'step' : nothing}>
              ${label}
            </li>`,
        )}
      </ol>
      <slot name="step-${this.step}"></slot>`;
  }

  private renderMedia() {
    const item = this.media[this.mediaIndex];
    if (!item) return nothing;
    const control = (key: string, glyph: string, action: () => void) =>
      html`<button type="button" aria-label=${this.text(key)} @click=${action}>
        ${glyph}
      </button>`;
    return html`<figure class="media" part="media" style="--_zoom:${this.zoom}">
      ${
        item.type === 'video'
          ? html`<video
              src=${item.src}
              controls
              aria-label=${item.alt}
            ></video>`
          : html`<img src=${item.src} alt=${item.alt} />`
      }
      <figcaption>
        ${item.caption ?? item.alt}
        (${this.mediaIndex + 1}/${this.media.length})
      </figcaption>
      ${control('previous', '‹', () => this.showMedia(this.mediaIndex - 1))}
      ${control('next', '›', () => this.showMedia(this.mediaIndex + 1))}
      ${control('zoomOut', '−', () => this.zoomBy(-0.5))}
      ${control('zoomIn', '+', () => this.zoomBy(0.5))}
    </figure>`;
  }

  private renderGuards() {
    return html`${
      this.discarding
        ? html`<span part="discard" role="alert">
            ${this.text('discard')}
            <button
              type="button"
              @click=${() => {
                this.discarding = false;
                this.requestUpdate();
              }}
            >
              ${this.text('keep')}
            </button>
            <button
              type="button"
              data-variant="danger"
              @click=${() => this.finishDismiss('close-button', '')}
            >
              ${this.text('discardConfirm')}
            </button>
          </span>`
        : nothing
    }
    ${
      this.dangerLevel === 'type'
        ? html`<label part="confirm-text"
            >${this.text('typeToConfirm', { text: this.confirmText })}
            <input
              autocomplete="off"
              .value=${this.typed}
              @input=${(event: Event) => {
                this.typed = (event.target as HTMLInputElement).value;
                this.requestUpdate();
              }}
          /></label>`
        : nothing
    }
    ${
      this.dontShowAgain
        ? html`<label part="remember"
            ><input
              type="checkbox"
              .checked=${this.never}
              @change=${(event: Event) => {
                this.never = (event.target as HTMLInputElement).checked;
              }}
            />
            ${this.text('dontShow')}</label
          >`
        : nothing
    }
    ${
      this.steps.length
        ? html`<button
              type="button"
              ?disabled=${this.step === 0}
              @click=${() => this.back()}
            >
              ${this.text('back')}
            </button>
            <button
              type="button"
              data-variant="primary"
              data-step-next
              ?disabled=${this.busy}
              @click=${() => this.next()}
            >
              ${this.text(
                this.step >= this.steps.length - 1 ? 'finish' : 'next',
              )}
            </button>`
        : nothing
    }`;
  }

  private renderFooter() {
    const filled =
      this.buttons.length ||
      this.steps.length ||
      this.discarding ||
      this.dontShowAgain ||
      this.dangerLevel === 'type' ||
      this.querySelector(':scope > [slot="footer"]') !== null;
    return html`<footer
      part="footer"
      data-layout=${this.footerLayout}
      ?hidden=${!filled}
    >
      ${this.renderGuards()}
      <slot name="footer" @slotchange=${() => this.requestUpdate()}></slot>
      ${this.buttons.map(
        (button, index) =>
          html`<button
            type="button"
            part="button"
            data-value=${button.value}
            data-variant=${button.variant ?? 'secondary'}
            ?data-default=${button.value === this.defaultAction}
            ?disabled=${
              button.disabled ||
              this.busy ||
              this.loading ||
              (button.variant === 'danger' && !this.confirmed())
            }
            aria-posinset=${index + 1}
            aria-setsize=${this.buttons.length}
            aria-describedby=${button.hint ? `tip-${index}` : nothing}
            @click=${() => this.activate(button.value)}
            @focus=${() => this.showTip(button.hint ? button.value : '')}
            @pointerenter=${() => this.showTip(button.hint ? button.value : '')}
            @blur=${() => this.showTip('')}
          >
            ${button.label}
          </button>`,
      )}
      ${this.buttons.map((button, index) =>
        button.hint
          ? html`<span
              class="hint"
              role="tooltip"
              part="tooltip"
              id="tip-${index}"
              ?hidden=${this.tip !== button.value}
              >${button.hint}</span
            >`
          : nothing,
      )}
    </footer>`;
  }

  private showTip(value: string): void {
    this.tip = value;
    this.requestUpdate();
  }

  private renderSpotlight() {
    const target = this.spotlight
      ? this.ownerDocument.querySelector(this.spotlight)
      : null;
    if (!target || !this.open) return nothing;
    const rect = target.getBoundingClientRect();
    const pad = this.spotlightPadding;
    return html`<div
      class="spotlight"
      part="spotlight"
      aria-hidden="true"
      style="left:${rect.x - pad}px;top:${rect.y - pad}px;width:${
        rect.width + 2 * pad
      }px;height:${rect.height + 2 * pad}px"
    ></div>`;
  }

  private renderCountdown() {
    if (this.autoClose <= 0 || !this.ticking) return nothing;
    const seconds = Math.ceil(this.left / 1000);
    return html`<div class="hint" part="countdown">
      <span>${this.text('remaining', { count: seconds })}</span>
      <progress
        aria-label=${this.text('remaining', { count: seconds })}
        max=${this.autoClose}
        value=${Math.min(this.left, this.autoClose)}
      ></progress>
      <button type="button" @click=${() => this.extend()}>
        ${this.text('extend')}
      </button>
    </div>`;
  }

  private surfaceStyle(): Record<string, string> {
    const vars: [string, string][] = [
      ['--war-modal-width', this.width],
      ['--war-modal-max-height', this.maxHeight],
      ['--war-modal-offset', this.offset],
      ['--war-modal-padding', this.padding],
      ['--war-modal-hero-height', this.heroHeight],
      [
        '--_opacity',
        `${Math.round(Math.min(1, Math.max(0, this.backdropOpacity)) * 100)}%`,
      ],
      [
        '--war-modal-duration',
        this.duration === 160 ? '' : `${this.duration}ms`,
      ],
    ];
    vars.push(
      [
        '--war-modal-font-scale',
        this.fontScale === 1 ? '' : `${this.fontScale}`,
      ],
      ['--war-modal-writing-mode', this.writingMode],
    );
    if (this.palette)
      palettes[
        this.palette === 'categorical'
          ? 'okabe-ito'
          : this.palette === 'diverging'
            ? 'orange-blue'
            : 'blues'
      ].colors.forEach((color, index) =>
        vars.push([`--war-palette-${index + 1}`, color]),
      );
    if (this.box && this.view === 'normal')
      vars.push(
        ['width', `${this.box.width}px`],
        ['height', `${this.box.height}px`],
        ['max-width', '100vw'],
      );
    if ((this.shift.x || this.shift.y) && this.view === 'normal')
      vars.push(['translate', `${this.shift.x}px ${this.shift.y}px`]);
    return Object.fromEntries(vars.filter(([, value]) => value));
  }

  override render() {
    const full =
      this.fullscreen || this.narrow || this.view === 'maximized' || undefined;
    // The server paints an open dialog; the client then promotes it to modal.
    return html`<dialog
      ?open=${onServer() && this.open}
      ?data-ssr=${onServer() && this.open}
      part="dialog"
      tabindex="-1"
      dir=${this.getAttribute('dir') ?? nothing}
      data-density=${this.density}
      data-testid=${this.testId || nothing}
      data-state=${
        !this.open
          ? 'closed'
          : this.busy
            ? 'busy'
            : this.loading
              ? 'loading'
              : 'open'
      }
      data-size=${this.size}
      data-modal=${String(!this.passive)}
      data-mode=${this.mode}
      data-layout-kind=${this.layout}
      data-backdrop=${this.backdropVariant}
      data-placement=${this.placement}
      data-variant=${this.variant}
      data-edge=${this.edge}
      data-transition=${this.transition}
      ?data-full=${Boolean(full)}
      ?data-flush=${this.flush}
      ?data-safe=${!this.noSafeAreas}
      ?data-responsive=${!this.noResponsive && this.variant === 'dialog'}
      ?data-minimized=${this.view === 'minimized'}
      role=${
        this.severity === 'danger' || this.severity === 'warning'
          ? 'alertdialog'
          : this.kind
      }
      data-severity=${this.severity || nothing}
      data-motion=${this.paused ? 'reduce' : this.motion}
      data-elevation=${this.elevation}
      ?data-dividers=${this.dividers}
      data-scroll-sticky=${String(!this.noSticky)}
      aria-modal=${String(!this.passive)}
      aria-busy=${this.busy ? 'true' : nothing}
      aria-labelledby=${this.heading ? 'title' : nothing}
      aria-label=${!this.heading && this.label ? this.label : nothing}
      aria-describedby=${
        this.description
          ? 'description'
          : this.subtitle
            ? 'subtitle'
            : this.kind === 'alertdialog' ||
                this.severity === 'danger' ||
                this.severity === 'warning'
              ? 'body'
              : nothing
      }
      @keydown=${this.onKeyDown}
      @cancel=${this.onCancel}
      @close=${this.onNativeClose}
      @pointerdown=${this.onPointerDown}
      @click=${this.onBackdropClick}
      @pointerenter=${this.onPointer}
      @pointermove=${this.onPointer}
      @pointerleave=${() => this.hold(false)}
      @focusin=${this.onFocusIn}
      @focusout=${() => this.hold(false)}
    >
      ${this.lazyParts && !this.opened ? nothing : this.renderPanel(full)}
      <span class="sr" id="description">${this.description}</span>
      ${this.renderSpotlight()}
    </dialog>`;
  }

  private renderPanel(full: boolean | undefined) {
    return html`<div class="panel">
      ${this.renderHeader()}
      ${
        this.querySelector(':scope > [slot="hero"]')
          ? html`<div class="hero" part="hero">
              <slot name="hero"></slot>
            </div>`
          : nothing
      }
      <div
        class="body"
        part="body"
        id="body"
        ?inert=${this.loading}
        @scroll=${(event: Event) => {
          const body = event.target as HTMLElement;
          body.toggleAttribute('data-scrolled', body.scrollTop > 0);
        }}
      >
        ${this.renderBody()}
      </div>
      ${this.renderCountdown()} ${this.renderFooter()}
      ${
        this.resizable && !full
          ? html`<button
              class="resize"
              part="resize"
              type="button"
              aria-label=${this.text('resize')}
              @pointerdown=${(event: PointerEvent) =>
                this.drag(event, (x, y) => this.resizeBy(x, y))}
              @keydown=${(event: KeyboardEvent) =>
                this.arrows(event, (x, y) => this.resizeBy(x, y))}
            >
              <span aria-hidden="true">◢</span>
            </button>`
          : nothing
      }
      ${
        this.loading
          ? html`<div class="overlay" part="overlay" role="status">
              <slot name="loading"
                >${this.loadingText || this.text('loading')}</slot
              >
            </div>`
          : nothing
      }
    </div>`;
  }
}

defineWarElement('modal', WarModal);

declare global {
  interface HTMLElementTagNameMap {
    'war-modal': WarModal;
  }
}
