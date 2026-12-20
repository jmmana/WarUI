import type { PropertyDeclarations } from 'lit';
import type { AutoCompleteStrings } from './autocomplete-i18n.js';
import { AutocompletePropsModelThemeTemplates } from './autocomplete-props-model-theme-templates.js';
import { type AutoCompleteHtmlRenderResult,type AutoCompleteRedactMode } from './autocomplete-security.js';

export class AutocompletePropsSheetPresentation extends AutocompletePropsModelThemeTemplates {
  static override properties: PropertyDeclarations = {
    minInputWidth: { type: Number, attribute: 'min-input-width' },
    debugOverlay: { type: Boolean, attribute: 'debug-overlay' },
    debugEvents: { type: Boolean, attribute: 'debug-events' },
    placeholderWhileScrolling: {
      type: Boolean,
      attribute: 'placeholder-while-scrolling',
    },
    placeholderTemplate: { attribute: false },
    scrollIdleMs: { type: Number, attribute: 'scroll-idle-ms' },
    autofillBehavior: { attribute: 'autofill-behavior' },
    optionMatcher: { attribute: false },
    sheetTitle: { attribute: 'sheet-title' },
    sheetCloseLabel: { attribute: 'sheet-close-label' },
    showSheetCloseButton: {
      type: Boolean,
      attribute: 'show-sheet-close-button',
    },
    sheetDoneLabel: { attribute: 'sheet-done-label' },
    sheetAutoFocus: { type: Boolean, attribute: 'sheet-auto-focus' },
    sheetRestoreFocus: { type: Boolean, attribute: 'sheet-restore-focus' },
    sheetAnimation: { attribute: 'sheet-animation' },
    sheetAnimationDuration: {
      type: Number,
      attribute: 'sheet-animation-duration',
    },
    swipeToDismiss: { type: Boolean, attribute: 'swipe-to-dismiss' },
    swipeDismissThreshold: {
      type: Number,
      attribute: 'swipe-dismiss-threshold',
    },
    swipeVelocityThreshold: {
      type: Number,
      attribute: 'swipe-velocity-threshold',
    },
    swipeHandle: { attribute: 'swipe-handle' },
    swipeFromContent: { attribute: 'swipe-from-content' },
    lockBodyScroll: { type: Boolean, attribute: 'lock-body-scroll' },
    closeOnHistoryBack: { type: Boolean, attribute: 'close-on-history-back' },
    hideKeyboardOnScroll: {
      type: Boolean,
      attribute: 'hide-keyboard-on-scroll',
    },
    respectSafeArea: { type: Boolean, attribute: 'respect-safe-area' },
    presentationLockWhileOpen: {
      type: Boolean,
      attribute: 'presentation-lock-while-open',
    },
    initialDetent: { type: Number, attribute: 'initial-detent' },
    expandOnInputFocus: { type: Boolean, attribute: 'expand-on-input-focus' },
    haptics: { attribute: 'haptics' },
    scrollIntoViewOnFocus: {
      type: Boolean,
      attribute: 'scroll-into-view-on-focus',
    },
    sheetDetents: { attribute: false },
    positionStrategy: { attribute: 'position-strategy' },
    portal: { reflect: true },
    loadLocale: { attribute: false },
    renderMode: { attribute: 'render-mode' },
    htmlSanitizer: { attribute: false },
    cspNonce: { attribute: 'csp-nonce' },
    redactQuery: { attribute: 'redact-query' },
    emptyPanelSummary: { attribute: false },
    ariaPopup: { attribute: 'aria-popup' },
    anchorElement: { attribute: false },
    keyboardAware: { type: Boolean, attribute: 'keyboard-aware' },
    presentationMode: { attribute: 'presentation-mode' },
  };

  /** Smallest width in px the input keeps while adornments collapse. */
  declare minInputWidth: number | undefined;

  /** Show a small panel with counts and timings (rendered rows, total, last filter time). */
  declare debugOverlay: boolean;

  /** Record every event with a sequence number and time for `getEventLog()`. */
  declare debugEvents: boolean;

  /** While the list scrolls, rows render `placeholderTemplate` instead of the (heavy) option template. */
  declare placeholderWhileScrolling: boolean;

  declare placeholderTemplate:
    ((ctx: { index: number; label: string }) => unknown) | undefined;

  /** Quiet time in ms after the last scroll before real rows return. Default 120. */
  declare scrollIdleMs: number;

  private isScrolling = false;

  private scrollIdleTimer: ReturnType<typeof setTimeout> | undefined;

  private lastFilterMs = 0;

  /** What to do when the browser autofills the field: keep the text (`acceptAsText`), pick the matching option (`resolveToOption`) or `ignore` it. */
  declare autofillBehavior: 'acceptAsText' | 'resolveToOption' | 'ignore';

  /** Finds the option for autofilled text; default is a case-insensitive label match. */
  declare optionMatcher:
    ((text: string, options: readonly unknown[]) => unknown) | undefined;

  /** Sheet mode (see `mobile-mode`): header title, close button, done button, focus, animation, swipe, scroll lock, history back, detents and haptics. */
  declare sheetTitle: string;

  declare sheetCloseLabel: string;

  declare showSheetCloseButton: boolean;

  declare sheetDoneLabel: string;

  declare sheetAutoFocus: boolean;

  declare sheetRestoreFocus: boolean;

  declare sheetAnimation: 'slide' | 'fade' | 'none';

  declare sheetAnimationDuration: number;

  declare swipeToDismiss: boolean;

  declare swipeDismissThreshold: number;

  declare swipeVelocityThreshold: number;

  declare swipeHandle: 'header' | 'handle' | 'sheet';

  declare swipeFromContent: 'never' | 'whenScrolledToTop';

  declare lockBodyScroll: boolean;

  declare closeOnHistoryBack: boolean;

  declare hideKeyboardOnScroll: boolean;

  declare respectSafeArea: boolean;

  declare presentationLockWhileOpen: boolean;

  declare sheetDetents: readonly number[] | undefined;

  declare initialDetent: number;

  declare expandOnInputFocus: boolean;

  declare haptics: 'off' | 'selection' | 'threshold' | 'all';

  declare scrollIntoViewOnFocus: boolean;

  private isSheetOpen = false;

  private sheetReturnFocus: Element | null = null;

  private closeReason = 'programmatic';

  private bodyOverflow = '';

  private popHandler: (() => void) | undefined;

  private detentIndex = 0;

  private swipe: { y: number; t: number; dy: number } | undefined;

  /** `fixed` positions the list against the viewport (for transformed or clipped parents); `auto` picks it. Default `absolute`. */
  declare positionStrategy: 'absolute' | 'fixed' | 'auto';

  /** Where the list is drawn: `inline`, `body` (top layer, above any clipping ancestor) or `auto` (top layer inside dialogs and transformed or clipped ancestors). */
  declare portal: 'inline' | 'body' | 'auto';

  /** Builds the spoken summary of the empty-query sections from their ids, labels and counts. */
  declare emptyPanelSummary:
    | ((
        sections: readonly { id: string; label: string; count: number }[],
      ) => string)
    | undefined;

  /** `text` (default) shows labels as text; `html` renders them as HTML and needs `htmlSanitizer`. */
  declare renderMode: 'text' | 'html';

  /** Cleans an HTML label before it is rendered (for example a DOMPurify call); without it `html` falls back to text. */
  declare htmlSanitizer: ((html: string) => unknown) | undefined;

  private htmlCacheFor: unknown;

  private readonly htmlCache = new Map<string, AutoCompleteHtmlRenderResult>();

  /** CSP nonce put on the style elements the component creates (when adopted stylesheets are unavailable). */
  declare cspNonce: string | undefined;

  /** How the typed text appears in events and the debug log: `length-only`, `hash` or `none` (default). */
  declare redactQuery: AutoCompleteRedactMode;

  declare loadLocale:
    ((locale: string) => Promise<AutoCompleteStrings>) | undefined;

  /** ARIA popup type (`aria-haspopup`): `listbox` (default), `grid` for multi-column results or `dialog` for an advanced picker. */
  declare ariaPopup: 'listbox' | 'grid' | 'dialog';

  /** What the list aligns to: the field row (`wrapper`, default), the `input`, or any element. */
  declare anchorElement: 'wrapper' | 'input' | HTMLElement;

  /** Track the on-screen keyboard and expose its height as `--war-keyboard-inset`. */
  declare keyboardAware: boolean;

  /** How the list is presented: `dropdown`, a bottom `sheet`, `fullscreen`, or `auto` (sheet on narrow viewports). */
  declare presentationMode: 'popup' | 'sheet' | 'fullscreen' | 'auto';

  constructor() {
    super();
    this.minInputWidth = undefined;
    this.debugOverlay = false;
    this.debugEvents = false;
    this.placeholderWhileScrolling = false;
    this.placeholderTemplate = undefined;
    this.scrollIdleMs = 120;
    this.autofillBehavior = 'acceptAsText';
    this.optionMatcher = undefined;
    this.sheetTitle = '';
    this.sheetCloseLabel = 'Close';
    this.showSheetCloseButton = true;
    this.sheetDoneLabel = '';
    this.sheetAutoFocus = true;
    this.sheetRestoreFocus = true;
    this.sheetAnimation = 'slide';
    this.sheetAnimationDuration = 250;
    this.swipeToDismiss = false;
    this.swipeDismissThreshold = 80;
    this.swipeVelocityThreshold = 0.5;
    this.swipeHandle = 'header';
    this.swipeFromContent = 'never';
    this.lockBodyScroll = false;
    this.closeOnHistoryBack = false;
    this.hideKeyboardOnScroll = false;
    this.respectSafeArea = true;
    this.presentationLockWhileOpen = false;
    this.sheetDetents = undefined;
    this.initialDetent = 0;
    this.expandOnInputFocus = false;
    this.haptics = 'off';
    this.scrollIntoViewOnFocus = false;
    this.positionStrategy = 'absolute';
    this.portal = 'inline';
    this.emptyPanelSummary = undefined;
    this.renderMode = 'text';
    this.htmlSanitizer = undefined;
    this.cspNonce = undefined;
    this.redactQuery = 'none';
    this.loadLocale = undefined;
    this.ariaPopup = 'listbox';
    this.anchorElement = 'wrapper';
    this.keyboardAware = false;
    this.presentationMode = 'popup';
  }
}
