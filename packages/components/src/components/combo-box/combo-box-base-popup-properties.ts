import type { PropertyDeclarations } from 'lit';

import { type WarComboBoxPlugin } from './combo-extend.js';

import { field, text } from './combo-box-values.js';
import { ComboBoxIconsProperties } from './combo-box-base-icons-properties.js';

/** Popup placement and mobile properties of the combo box. */
export abstract class ComboBoxPopupProperties extends ComboBoxIconsProperties {
  static override properties: PropertyDeclarations = {
    plugins: { attribute: false },
    devtools: { type: Boolean },
    debugLabel: { attribute: 'debug-label' },
    getOptionId: { attribute: false },
    styleInjection: { attribute: 'style-injection' },
    nonce: {},
    inputMode: { attribute: 'input-mode' },
    enterKeyHint: { attribute: 'enter-key-hint' },
    mobilePopupPlacement: { attribute: 'mobile-popup-placement' },
    touchSelectThreshold: { type: Number, attribute: 'touch-select-threshold' },
    keyboardInset: { type: Number, attribute: 'keyboard-inset' },
    defaultOpen: { type: Boolean, attribute: 'default-open' },
    ssrRenderPopup: { type: Boolean, attribute: 'ssr-render-popup' },
    preserveEarlyInput: { type: Boolean, attribute: 'preserve-early-input' },
    popupMode: { attribute: 'popup-mode', reflect: true },
    sheetSnapPoints: { attribute: false },
    sheetInitialSnap: { type: Number, attribute: 'sheet-initial-snap' },
    sheetDismissOnSwipe: { type: Boolean, attribute: 'sheet-dismiss-on-swipe' },
    sheetBackdrop: { type: Boolean, attribute: 'sheet-backdrop' },
    sheetFraction: { state: true },
    popupType: { attribute: 'popup-type', reflect: true },
    childrenField: { attribute: 'children-field' },
    parentIdField: { attribute: 'parent-id-field' },
    idField: { attribute: 'id-field' },
    expandedKeys: { attribute: false },
    expandOnFilter: { type: Boolean, attribute: 'expand-on-filter' },
    selectableNodes: { attribute: 'selectable-nodes' },
  };

  declare plugins: readonly WarComboBoxPlugin[];
  /** Records events, reducer diffs and middleware traces locally for `inspect()`. */
    declare devtools: boolean;
  declare debugLabel: string;
  /** `adopted` (default), `nonce-style-element` or `none`: how the stylesheet reaches the shadow root. */
    declare styleInjection: 'adopted' | 'nonce-style-element' | 'none';
  /** CSP nonce for the style element when `styleInjection` is `nonce-style-element`. */
    declare nonce: string;
  /** Virtual keyboard type: `text`, `search`, `numeric`... */
    declare inputMode: string;
  declare enterKeyHint: string;
  /** Where the popup goes on small screens. */
    declare mobilePopupPlacement: 'auto' | 'above' | 'fullscreen-sheet';
  /** Finger travel in pixels above which a touch is a scroll, not a selection. */
    declare touchSelectThreshold: number;
  /** Height of the on-screen keyboard, when the browser does not report it. */
    declare keyboardInset: number;
  /** Opens the popup when the element first renders. */
    declare defaultOpen: boolean;
  /** Includes the open popup in server output when `defaultOpen` is set. */
    declare ssrRenderPopup: boolean;
  /** Keeps text typed into the server-rendered input before hydration. */
    declare preserveEarlyInput: boolean;
  /** Builds the DOM id of an option from its data, for stable ids across renders. */
    declare getOptionId: ((item: unknown, index: number) => string) | undefined;
  /** `popover` (default) or `bottomSheet`: a draggable sheet for touch devices. */
    declare popupMode: 'popover' | 'bottomSheet';
  /** Heights the sheet snaps to, as fractions of the viewport. */
    declare sheetSnapPoints: readonly number[];
  declare sheetInitialSnap: number;
  declare sheetDismissOnSwipe: boolean;
  declare sheetBackdrop: boolean;
  declare sheetFraction: number;
  /** `listbox` (default), `grid` (multi-column rows) or `tree` (hierarchy). */
    declare popupType: 'listbox' | 'grid' | 'tree';
  declare childrenField: string;
  /** Builds the tree from a flat list: the field holding the parent's id. */
    declare parentIdField: string;
  declare idField: string;
  /** Values of the expanded nodes. */
    declare expandedKeys: readonly unknown[];
  /** Filtering opens the ancestors of matches. */
    declare expandOnFilter: boolean;
  declare selectableNodes: 'leaf' | 'all';

  constructor() {
    super();
    this.plugins = [];
    this.devtools = false;
    this.debugLabel = '';
    this.getOptionId = undefined;
    this.styleInjection = 'adopted';
    this.nonce = '';
    this.inputMode = '';
    this.enterKeyHint = '';
    this.mobilePopupPlacement = 'auto';
    this.touchSelectThreshold = 10;
    this.keyboardInset = 0;
    this.defaultOpen = false;
    this.ssrRenderPopup = false;
    this.preserveEarlyInput = true;
    this.popupMode = 'popover';
    this.sheetSnapPoints = [0.5, 0.95];
    this.sheetInitialSnap = 0.5;
    this.sheetDismissOnSwipe = true;
    this.sheetBackdrop = true;
    this.sheetFraction = 0;
    this.popupType = 'listbox';
    this.childrenField = 'children';
    this.parentIdField = '';
    this.idField = 'id';
    this.expandedKeys = [];
    this.expandOnFilter = true;
    this.selectableNodes = 'leaf';
  }
}
