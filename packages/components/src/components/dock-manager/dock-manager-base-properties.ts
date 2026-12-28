import { type DockLayout } from '@warlockcode/warui-core/dock/layout';
import { type DockPane } from '@warlockcode/warui-core/dock/document-area';

import { WarKitElement } from '../../base/war-kit-element.js';

import {
  type WarDockTabPosition,
  type WarDockTabSizing,
  type WarDockOverflow,
  type WarDockTabContext,
} from './dock-manager-types.js';

/** Declares the public properties and state fields of the dock manager. */
export abstract class WarDockManagerBaseProperties extends WarKitElement {
  static override properties = {
    ...WarKitElement.properties,
    layout: { type: Object },
    tabPosition: { attribute: 'tab-position', reflect: true },
    tabIcons: { type: Boolean, attribute: 'tab-icons' },
    closeButtons: { type: Boolean, attribute: 'close-buttons' },
    middleClickClose: { type: Boolean, attribute: 'middle-click-close' },
    maximizable: { type: Boolean },
    tabSizing: { attribute: 'tab-sizing' },
    overflow: {},
    reorderable: { type: Boolean },
    dockable: { type: Boolean },
    verticalText: { type: Boolean, attribute: 'vertical-text', reflect: true },
    lazy: { type: Boolean },
    compactBelow: { type: Number, attribute: 'compact-below' },
    tabTemplate: { attribute: false },
    menuOpen: { state: true },
    maximizedId: { state: true },
    hotZone: { state: true },
    overflowing: { state: true },
    floats: { state: true },
    splits: { state: true },
    keyboardStep: { type: Number, attribute: 'keyboard-step' },
    collapseOnDoubleClick: { attribute: false },
    doubleClickAction: { attribute: 'double-click-action' },
    vetoMessage: { attribute: 'veto-message' },
    paneContentResizeDebounce: {
      type: Number,
      attribute: 'pane-content-resize-debounce',
    },
    keyboardLargeStep: { type: Number, attribute: 'keyboard-large-step' },
    compact: { state: true },
  };
  declare layout: DockLayout | null;
  declare tabPosition: WarDockTabPosition;
  declare tabIcons: boolean;
  declare closeButtons: boolean;
  declare middleClickClose: boolean;
  declare maximizable: boolean;
  declare tabSizing: WarDockTabSizing;
  declare overflow: WarDockOverflow;
  declare reorderable: boolean;
  declare dockable: boolean;
  declare verticalText: boolean;
  declare lazy: boolean;
  declare compactBelow: number;
  declare tabTemplate:
    ((pane: DockPane, context: WarDockTabContext) => unknown) | null;
  declare menuOpen: string;
  declare maximizedId: string;
  declare hotZone: string;
  declare overflowing: Record<string, boolean> | null;
  declare floats: boolean;
  declare splits: boolean;
  /** Percent of its split an arrow key moves a splitter. */
  declare keyboardStep: number;
  /** False stops a double click on a splitter from collapsing a pane. */
  declare collapseOnDoubleClick: boolean;
  /** What a double click or Enter on a splitter does. */
  declare doubleClickAction: 'collapse' | 'reset' | 'equalize' | 'none';
  /** Read out when a keyboard resize is refused. */
  declare vetoMessage: string;
  /** Quiet time before `war-pane-content-resize`, in milliseconds. */
  declare paneContentResizeDebounce: number;
  /** Percent moved with Shift held. */
  declare keyboardLargeStep: number;
  declare compact: boolean;
  constructor() {
    super();
    this.layout = null;
    this.tabPosition = 'top';
    this.tabIcons = true;
    this.closeButtons = true;
    this.middleClickClose = true;
    this.maximizable = false;
    this.tabSizing = 'auto';
    this.overflow = 'scroll';
    this.reorderable = true;
    this.dockable = true;
    this.verticalText = false;
    this.lazy = false;
    this.compactBelow = 0;
    this.tabTemplate = null;
    this.menuOpen = '';
    this.maximizedId = '';
    this.hotZone = '';
    this.overflowing = null;
    this.floats = false;
    this.splits = false;
    this.keyboardStep = 1;
    this.collapseOnDoubleClick = true;
    this.doubleClickAction = 'collapse';
    this.vetoMessage = '';
    this.paneContentResizeDebounce = 100;
    this.keyboardLargeStep = 10;
    this.compact = false;
  }
}
