import { ModalBaseBehavior } from './modal-base-behavior.js';
import { close, hide, dismiss, dialog } from './modal-dialog.js';
import { pause } from './modal-timer.js';
import { focus } from './modal-accessibility.js';
import { back, text } from './modal-media.js';
import type { PropertyDeclarations } from 'lit';

/** Propiedades reactivas de diálogo, contenido y severidad de `WarModal`. */
export class ModalBaseDialogProperties extends ModalBaseBehavior {
  static override properties: PropertyDeclarations = {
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

  constructor() {
    super();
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
  }
}
