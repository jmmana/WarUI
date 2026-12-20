import { html } from 'lit';
import type { MultiSelectPanelMode } from './ms-mobile.js';
import type { PropertyDeclarations } from 'lit';
import { MultiSelectPropsAppearanceMessagesPerf } from './multi-select-props-appearance-messages-perf.js';

export class MultiSelectPropsMobileSheet extends MultiSelectPropsAppearanceMessagesPerf {
  static override properties: PropertyDeclarations = {
    mobileBreakpoint: { type: Number, attribute: 'mobile-breakpoint' },
    breakpointSource: { type: String, attribute: 'breakpoint-source' },
    panelMode: { type: String, attribute: 'panel-mode' },
    mobilePanelMode: { type: String, attribute: 'mobile-panel-mode' },
    fullscreenThreshold: { type: Number, attribute: 'fullscreen-threshold' },
    mobileSearchAutofocus: {
      type: String,
      attribute: 'mobile-search-autofocus',
    },
    searchAutofocusThreshold: {
      type: Number,
      attribute: 'search-autofocus-threshold',
    },
    sheetSnapPoints: { attribute: false },
    sheetInitialSnap: { type: Number, attribute: 'sheet-initial-snap' },
    nativeFallback: { type: String, attribute: 'native-fallback' },
    keyboardAware: { type: Boolean, attribute: 'keyboard-aware' },
    respectSafeArea: { type: Boolean, attribute: 'respect-safe-area' },
    closeOnBack: { type: Boolean, attribute: 'close-on-back' },
    modalityAware: { type: Boolean, attribute: 'modality-aware' },
    compactPlaceholder: { type: String, attribute: 'compact-placeholder' },
    compactThreshold: { type: Number, attribute: 'compact-threshold' },
    fullscreenTitle: { type: String, attribute: 'fullscreen-title' },
    doneLabel: { type: String, attribute: 'done-label' },
    mobileFooter: { type: Boolean, attribute: 'mobile-footer' },
    animation: { type: String, attribute: 'animation' },
    animationDuration: { type: Number, attribute: 'animation-duration' },
    preserveStateOnResize: {
      type: Boolean,
      attribute: 'preserve-state-on-resize',
    },
    tapSlop: { type: Number, attribute: 'tap-slop' },
    pressDelay: { type: Number, attribute: 'press-delay' },
    renderMode: { type: String, attribute: 'render-mode' },
    sanitizer: { attribute: false },
    cspNonce: { type: String, attribute: 'csp-nonce' },
    strictData: { type: Boolean, attribute: 'strict-data' },
    labelFallback: { type: String, attribute: 'label-fallback' },
    maxSearchLength: { type: Number, attribute: 'max-search-length' },
    maxLabelLength: { type: Number, attribute: 'max-label-length' },
  };

  /** Width at or below which the field counts as mobile (A23-F01). */
  declare mobileBreakpoint: number;

  /** What the breakpoint is measured against (A23-F01). */
  declare breakpointSource: 'viewport' | 'container';

  /** Dropdown, sheet or fullscreen, or auto (A23-F06). */
  declare panelMode: 'auto' | MultiSelectPanelMode;

  /** Mode auto picks on mobile (A23-F06). */
  declare mobilePanelMode: MultiSelectPanelMode;

  /** Option count above which auto goes fullscreen on mobile (A23-F06). */
  declare fullscreenThreshold: number;

  /** Whether opening focuses the search on mobile (A23-F11). */
  declare mobileSearchAutofocus: 'always' | 'never' | 'auto';

  /** Option count from which auto focuses the search (A23-F11). */
  declare searchAutofocusThreshold: number;

  /** Sheet heights as viewport fractions (A23-F07). */
  declare sheetSnapPoints: readonly number[];

  /** Index of the snap point the sheet opens at (A23-F07). */
  declare sheetInitialSnap: number;

  /** Use a native multiple select (A23-F15). */
  declare nativeFallback: 'never' | 'mobile' | 'always';

  /** Keeps the panel above the on-screen keyboard (A23-F10). */
  declare keyboardAware: boolean;

  /** Pads the panel by the device safe-area insets (A23-F12). */
  declare respectSafeArea: boolean;

  /** The browser Back action closes the panel (A23-F14). */
  declare closeOnBack: boolean;

  /** Resolves the panel mode from the last input modality (A23-F24). */
  declare modalityAware: boolean;

  /** Shorter placeholder for narrow fields (A23-F20). */
  declare compactPlaceholder: string;

  /** Width under which the compact placeholder shows (A23-F20). */
  declare compactThreshold: number;

  /** Title of the fullscreen panel header (A23-F08). */
  declare fullscreenTitle: string;

  /** Label of the fullscreen Done action (A23-F08). */
  declare doneLabel: string;

  /** Sticky footer with Clear and Apply in the panel (A23-F19). */
  declare mobileFooter: boolean;

  /** Panel animation, auto follows reduced motion (A23-F21). */
  declare animation: 'auto' | 'full' | 'fade' | 'none';

  /** Panel animation length in ms (A23-F21). */
  declare animationDuration: number;

  /** Keeps staged selection and scroll through resize and rotation (A23-F17). */
  declare preserveStateOnResize: boolean;

  /** Movement in px under which a touch is a tap (A23-F18). */
  declare tapSlop: number;

  /** Milliseconds a touch must stay down to count (A23-F18). */
  declare pressDelay: number;

  /** Whether templates produce text or sanitized HTML (A24-F05). */
  declare renderMode: 'text' | 'html';

  /** Required to use renderMode html (A24-F05). */
  declare sanitizer: ((html: string) => string) | undefined;

  /** Nonce for stylesheets the field injects (A24-F08). */
  declare cspNonce: string;

  /** Treat malformed data as an error instead of repairing it (A24-F09). */
  declare strictData: boolean;

  /** What shows when an option has no label (A24-F11). */
  declare labelFallback: 'value' | 'placeholder' | 'skip';

  /** Longest search text accepted; 0 is unlimited (A24-F13). */
  declare maxSearchLength: number;

  /** Longest option label shown; 0 is unlimited (A24-F13). */
  declare maxLabelLength: number;

  constructor() {
    super();
    this.mobileBreakpoint = 640;
    this.breakpointSource = 'viewport';
    this.panelMode = 'auto';
    this.mobilePanelMode = 'sheet';
    this.fullscreenThreshold = 200;
    this.mobileSearchAutofocus = 'auto';
    this.searchAutofocusThreshold = 20;
    this.sheetSnapPoints = [0.5, 0.95];
    this.sheetInitialSnap = 0;
    this.nativeFallback = 'never';
    this.keyboardAware = false;
    this.respectSafeArea = false;
    this.closeOnBack = false;
    this.modalityAware = false;
    this.compactPlaceholder = '';
    this.compactThreshold = 240;
    this.fullscreenTitle = '';
    this.doneLabel = 'Done';
    this.mobileFooter = false;
    this.animation = 'auto';
    this.animationDuration = 150;
    this.preserveStateOnResize = true;
    this.tapSlop = 10;
    this.pressDelay = 0;
    this.renderMode = 'text';
    this.sanitizer = undefined;
    this.cspNonce = '';
    this.strictData = false;
    this.labelFallback = 'value';
    this.maxSearchLength = 200;
    this.maxLabelLength = 0;
  }
}
