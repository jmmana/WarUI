import { ModalBaseDialogProperties } from './modal-base-dialog-properties.js';
import type { WarModalButton } from './modal-types.js';
import { show, close, dialog } from './modal-dialog.js';
import { attention } from './modal-timer.js';
import { focus } from './modal-accessibility.js';
import { next, back, text } from './modal-media.js';
import type { PropertyDeclarations } from 'lit';

/** Propiedades reactivas de tamaño, posición, transición y apariencia de `WarModal`. */
export class ModalBaseLayoutProperties extends ModalBaseDialogProperties {
  static override properties: PropertyDeclarations = {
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
  };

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

  constructor() {
    super();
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
  }
}
