import { html, nothing, type PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { onServer, releaseServerDialog } from '../../base/server-dialog.js';
import { WarElement } from '../../base/war-element.js';
import { FocusRestoreController } from '../../controllers/focus-restore.js';
import { FocusTrapController } from '../../controllers/focus-trap.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import { lockScroll } from '../../controllers/overlay/scroll-lock.js';
import { modalCoreStyles } from './modal-core-styles.js';
import type * as Actions from './features/actions.js';
import type * as Frame from './features/frame.js';
import type * as Guards from './features/guards.js';
import type * as I18n from './features/i18n.js';
import type * as Layout from './features/layout.js';
import type * as Media from './features/media.js';
import type * as Route from './features/route.js';
import type * as Theming from './features/theming.js';
import type * as WindowControls from './features/window-controls.js';
import type * as Wizard from './features/wizard.js';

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

const coreMessages: Record<string, string> = {
  close: 'Close',
  loading: 'Loading…',
  retry: 'Retry',
  failed: 'Something went wrong.',
  empty: 'Nothing to show.',
  invalid: 'The data is not valid.',
  opened: '{name} opened',
  closed: '{name} closed',
  attention: 'This dialog needs your answer.',
  back: 'Back',
  next: 'Next',
  finish: 'Finish',
  previous: 'Previous',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  extend: 'More time',
  dontShow: 'Do not show this again',
  typeToConfirm: 'Type {text} to confirm',
  minimize: 'Minimise',
  maximize: 'Maximise',
  restore: 'Restore',
  move: 'Move with arrow keys',
  resize: 'Resize with arrow keys',
  step: 'Step {step} of {total}',
  keys: 'Escape closes. Tab and Shift+Tab move between controls.',
  discard: 'Discard unsaved changes?',
  keep: 'Keep editing',
  discardConfirm: 'Discard',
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

const emptyShortcuts: Record<string, string> = {};
const emptyButtons: WarModalButton[] = [];
const emptySteps: string[] = [];
const emptyMedia: WarModalMedia[] = [];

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
  static override styles = [WarElement.styles, modalCoreStyles];

  /** Loaded when one of their properties is set; `modal/full` loads all. */
  static override features = {
    theming: {
      props: {
        brand: '',
        palette: '',
        density: 'normal',
        fontScale: 1,
        writingMode: '',
        theme: 'auto',
      },
      load: () => import('./features/theming.js'),
    },
    i18n: {
      props: {
        locale: '',
        messages: null,
        pseudoLocale: false,
        numberingSystem: '',
      },
      load: () => import('./features/i18n.js'),
    },
    windowControls: {
      props: {
        movable: false,
        resizable: false,
        minWidth: 240,
        minHeight: 160,
        maximizable: false,
        minimizable: false,
        view: 'normal',
        persistKey: '',
        storage: null,
      },
      load: () => import('./features/window-controls.js'),
    },
    media: {
      props: { media: [], mediaIndex: 0 },
      load: () => import('./features/media.js'),
    },
    wizard: {
      props: { steps: [], step: 0 },
      load: () => import('./features/wizard.js'),
    },
    guards: {
      props: {
        dirty: false,
        guard: null,
        dangerLevel: 'none',
        confirmText: '',
        dontShowAgain: false,
        dismissDays: 0,
        onConfirm: null,
      },
      load: () => import('./features/guards.js'),
    },
    frame: {
      props: {
        frameSrc: '',
        frameSandbox: 'allow-scripts allow-forms',
        frameOrigin: '',
      },
      load: () => import('./features/frame.js'),
    },
    countdown: {
      props: { autoClose: 0, noPauseOnHover: false },
      load: () => import('./features/countdown.js'),
    },
    route: {
      props: { route: '', closeOnBack: false },
      load: () => import('./features/route.js'),
    },
    chrome: {
      props: {
        spotlight: '',
        spotlightPadding: 8,
        backdropVariant: 'dim',
        backdropOpacity: 0.5,
        elevation: 0,
        severity: '',
        icon: '',
        headerBadge: '',
        dividers: false,
        noSticky: false,
        attentionEffect: 'shake',
        loading: false,
        loadingText: '',
        heroHeight: '',
      },
      load: () => import('./features/chrome.js'),
    },
    layout: {
      props: {
        placement: 'center',
        offset: '',
        fullscreen: false,
        fullscreenBelow: 0,
        variant: 'dialog',
        edge: 'end',
        noResponsive: false,
        flush: false,
        noSafeAreas: false,
        noKeyboardAware: false,
        mode: 'dialog',
        layout: 'default',
        compactBelow: 0,
        container: '',
        originElement: null,
        transition: 'fade',
        duration: 160,
        motion: 'auto',
      },
      load: () => import('./features/layout.js'),
    },
    actions: {
      props: {
        buttons: [],
        defaultAction: '',
        shortcuts: emptyShortcuts,
        showKeys: false,
        textAlternative: '',
        loader: null,
        template: null,
        data: undefined,
        keepAlive: false,
        empty: false,
        emptyContent: '',
        invalid: false,
      },
      load: () => import('./features/actions.js'),
    },
  };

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
    this.shortcuts = emptyShortcuts;
    this.announcements = 'polite';
    this.noFocusOnError = false;
    this.showKeys = false;
    this.severity = '';
    this.icon = '';
    this.buttons = emptyButtons;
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
    this.steps = emptySteps;
    this.step = 0;
    this.media = emptyMedia;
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
    if (changed.has('brand'))
      this.feature<typeof Theming>('theming')?.applyBrand(this);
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

  protected override updated(changed: PropertyValues): void {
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
      this.feature<typeof Layout>('layout')?.leavePortal(this);
      if (changed.has('route') && this.route)
        this.feature<typeof Route>('route')?.onHistory(this);
    } else if (this.unlock) {
      if (
        (changed.has('route') || changed.has('closeOnBack')) &&
        !this.routed &&
        (this.route || this.closeOnBack)
      )
        this.feature<typeof Route>('route')?.enterRoute(this);
      if (changed.has('loader') && this.loader && !this.loaded)
        void this.feature<typeof Actions>('actions')?.load(this);
      if (
        changed.has('compactBelow') &&
        this.compactBelow > 0 &&
        !this.observer &&
        this.dialog
      )
        this.feature<typeof Layout>('layout')?.observe(this, this.dialog);
      if (changed.has('persistKey') && !this.box && this.persistKey)
        this.feature<typeof WindowControls>('windowControls')?.restoreSize(
          this,
        );
    }
  }

  private showDialog(): void {
    if (this.feature<typeof Layout>('layout')?.enterPortal(this)) return;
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
    this.feature<typeof WindowControls>('windowControls')?.restoreSize(this);
    const layout = this.feature<typeof Layout>('layout');
    layout?.observe(this, dialog);
    layout?.applyOrigin(this, dialog);
    this.feature<typeof Route>('route')?.enterRoute(this);
    layout?.stackNotice(this, dialog, openModals);
    void this.feature<typeof Actions>('actions')?.load(this);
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
    this.observer = undefined;
    const dialog = this.dialog;
    if (dialog?.open) {
      if (typeof dialog.close === 'function') dialog.close();
      else dialog.removeAttribute('open');
    }
    this.feature<typeof Route>('route')?.leaveRoute(this);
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

  private readonly onHistory = (): void => {
    this.feature<typeof Route>('route')?.onHistory(this);
  };

  private readonly onViewport = (update: boolean | Event = true): void => {
    this.feature<typeof Layout>('layout')?.onViewport(this, update);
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
    this.feature<typeof Layout>('layout')?.leavePortal(this);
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
    return this.feature<typeof Wizard>('wizard')?.next(this) ?? false;
  }

  /** Goes to the previous wizard step. */
  back(): void {
    this.feature<typeof Wizard>('wizard')?.back(this);
  }

  /** Shows another media item, wrapping around. */
  showMedia(index: number): void {
    this.feature<typeof Media>('media')?.showMedia(this, index);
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
    await this.feature<typeof Actions>('actions')?.load(this);
  }

  private fail(error: unknown): void {
    this.failure = error;
    this.emit('error', { error });
    this.requestUpdate();
  }

  private readonly onMessage = (event: MessageEvent): void => {
    this.feature<typeof Frame>('frame')?.onMessage(this, event);
  };

  private async confirmDismiss(
    reason: WarModalReason,
    returnValue: string,
  ): Promise<void> {
    await this.feature<typeof Guards>('guards')?.confirmDismiss(
      this,
      reason,
      returnValue,
    );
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
    void this.feature<typeof Guards>('guards')?.runConfirm(this, value);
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
    if (
      this.feature<typeof Actions>('actions')?.runShortcut(this, event) ||
      this.rove(event)
    )
      return;
    if (this.feature<typeof Media>('media')?.onKeyDown(this, event)) return;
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

  private text(key: string, values: Record<string, string | number> = {}) {
    const i18n = this.feature<typeof I18n>('i18n');
    if (i18n) return i18n.text(this, key, values);
    let template = coreMessages[key] ?? key;
    if (key === 'errors')
      template =
        Number(values.count) === 1
          ? '{count} field needs attention'
          : '{count} fields need attention';
    else if (key === 'remaining')
      template =
        Number(values.count) === 1
          ? 'Closes in {count} second'
          : 'Closes in {count} seconds';
    return template.replace(/\{(\w+)\}/g, (match, name: string) =>
      values[name] === undefined ? match : String(values[name]),
    );
  }

  private renderHeader() {
    const draggable = this.movable && this.view !== 'maximized';
    return html`<header
      part="header"
      ?data-drag=${draggable}
      @pointerdown=${(event: PointerEvent) => {
        if (draggable)
          this.feature<typeof WindowControls>('windowControls')?.drag(
            this,
            event,
            (x, y) => this.moveBy(x, y),
          );
        this.feature<typeof Layout>('layout')?.swipeStart(this, event);
      }}
    >
      ${this.renderFeature('chrome', 'icon')}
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
      ${this.renderFeature('chrome', 'badge')}
      ${this.renderFeature('windowControls', 'header')}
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
    ${this.renderFeature('wizard', 'body')} ${this.renderFeature('media')}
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
    ${this.renderFeature('actions', 'body-extras')}
    ${this.renderFeature('frame')}`;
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
      ${this.renderFeature('guards')} ${this.renderFeature('wizard', 'footer')}
      <slot name="footer" @slotchange=${() => this.requestUpdate()}></slot>
      ${this.renderFeature('actions', 'buttons')}
    </footer>`;
  }

  private showTip(value: string): void {
    this.tip = value;
    this.requestUpdate();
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
    const paletteVars =
      this.feature<typeof Theming>('theming')?.paletteVars(this);
    if (paletteVars) vars.push(...paletteVars);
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
      ${this.renderFeature('chrome', 'spotlight')}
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
      ${this.renderFeature('countdown')} ${this.renderFooter()}
      ${this.renderFeature('windowControls', 'resize', full)}
      ${this.renderFeature('chrome', 'overlay')}
    </div>`;
  }
}

defineWarElement('modal', WarModal);

declare global {
  interface HTMLElementTagNameMap {
    'war-modal': WarModal;
  }
}
