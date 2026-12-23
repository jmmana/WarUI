import { type WarTabsGroup, type WarTabsItem } from './types.js';
import { type PropertyDeclarations } from 'lit';
import { TabsProperties2 } from './tabs-properties-2.js';

/** Reactive properties group 3 of the tabs. */
export class TabsProperties3 extends TabsProperties2 {
  static override properties: PropertyDeclarations = {
    preload: { type: String },
    preloadLimit: { type: Number, attribute: 'preload-limit' },
    closable: { type: Boolean },
    closeSelect: { type: String, attribute: 'close-select' },
    addable: { type: Boolean },
    addPosition: { type: String, attribute: 'add-position' },
    maxTabs: { type: Number, attribute: 'max-tabs' },
    reorderable: { type: Boolean },
    renamable: { type: Boolean },
    uniqueNames: { type: Boolean, attribute: 'unique-names' },
    detachable: { type: Boolean },
    detachHook: { attribute: false },
    contextMenu: { type: Boolean, attribute: 'context-menu' },
    longPress: { type: Number, attribute: 'long-press' },
    recentLimit: { type: Number, attribute: 'recent-limit' },
    groups: { attribute: false },
    confirmClose: { attribute: false },
    validate: { type: Boolean },
    mode: { type: String },
    linear: { type: Boolean },
    dirty: { attribute: false },
    warnUnsaved: { type: Boolean, attribute: 'warn-unsaved' },
    permissions: { attribute: false },
    permissionMode: { type: String, attribute: 'permission-mode' },
    pattern: { type: String },
    undoable: { type: Boolean },
    debug: { type: Boolean },
    announce: { type: Boolean },
  };

  /** When likely tabs are prepared. */
  declare preload: 'none' | 'hover' | 'idle';

  /** Most panels prepared ahead of time. */
  declare preloadLimit: number;

  /** Tabs have a close button. */
  declare closable: boolean;

  /** Neighbour selected after closing the current tab. */
  declare closeSelect: 'next' | 'previous';

  /** Show the add button. */
  declare addable: boolean;

  /** Where a new tab goes. */
  declare addPosition: 'end' | 'after';

  /** Most tabs that can be open; 0 is unlimited. */
  declare maxTabs: number;

  /** Tabs can be dragged or moved with Alt and Shift plus arrows. */
  declare reorderable: boolean;

  /** Double click or F2 edits a label. */
  declare renamable: boolean;

  /** Renaming refuses repeated labels. */
  declare uniqueNames: boolean;

  /** Offer to detach a tab. */
  declare detachable: boolean;

  /** Receives the panel nodes of a detached tab. */
  declare detachHook: ((value: string, nodes: Element[]) => void) | undefined;

  /** Right click or Shift F10 opens tab actions. */
  declare contextMenu: boolean;

  /** Milliseconds of a touch that opens tab actions; 0 is off. */
  declare longPress: number;

  /** Closed tabs kept for `restore()`. */
  declare recentLimit: number;

  /** Named, coloured, collapsible groups. */
  declare groups: WarTabsGroup[];

  /** Asked before closing a modified tab. */
  declare confirmClose:
    ((item: WarTabsItem) => boolean | Promise<boolean>) | undefined;

  /** Count invalid fields of each panel. */
  declare validate: boolean;

  /** `steps` turns the tabs into a wizard. */
  declare mode: 'tabs' | 'steps';

  /** Steps cannot be skipped. */
  declare linear: boolean;

  /** Tabs the host marks as unsaved. */
  declare dirty: string[];

  /** Warn before leaving the page with unsaved tabs. */
  declare warnUnsaved: boolean;

  /** Permissions granted by the host. The server must still check them. */
  declare permissions: string[];

  /** What happens to tabs without permission. */
  declare permissionMode: 'disable' | 'hide';

  /** `workspace` enables add, close, reorder and a saved layout. */
  declare pattern: '' | 'workspace';

  /** Record close, move and rename for undo and redo. */
  declare undoable: boolean;

  /** Show the tab model under the panels. */
  declare debug: boolean;

  /** Announce changes through a live region. */
  declare announce: boolean;

  constructor() {
    super();
    this.preload = 'none';
    this.preloadLimit = 2;
    this.closable = false;
    this.closeSelect = 'next';
    this.addable = false;
    this.addPosition = 'end';
    this.maxTabs = 0;
    this.reorderable = false;
    this.renamable = false;
    this.uniqueNames = false;
    this.detachable = false;
    this.contextMenu = false;
    this.longPress = 0;
    this.recentLimit = 10;
    this.groups = [];
    this.validate = false;
    this.mode = 'tabs';
    this.linear = false;
    this.dirty = [];
    this.warnUnsaved = false;
    this.permissions = [];
    this.permissionMode = 'disable';
    this.pattern = '';
    this.undoable = false;
    this.debug = false;
    this.announce = false;
  }
}
