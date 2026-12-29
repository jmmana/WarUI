import type {
  WarTreeAnimation,
  WarTreeExpandTrigger,
  WarTreePersist,
} from './tree-view-expand-types.js';
import { TreeViewProperties } from './tree-view-properties.js';
import type { WarTreeItem } from './tree-view-types.js';

/** An attribute that is on unless it says `false`. */
const isNotFalse = (value: string | null) => value !== 'false';

/** The options of opening and closing: any of them loads their code. */
export const treeViewExpandOptions = {
  showToggle: { attribute: 'show-toggle', converter: isNotFalse },
  toggleSize: { type: String, attribute: 'toggle-size' },
  indent: { type: Number },
  onToggleClick: { attribute: false },
  expandSiblingsOnAsterisk: {
    attribute: 'expand-siblings-on-asterisk',
    converter: isNotFalse,
  },
  emitPerNodeEvents: { type: Boolean, attribute: 'emit-per-node-events' },
  expandTrigger: { type: String, attribute: 'expand-trigger' },
  collapseOnTriggerWhenExpanded: {
    attribute: 'collapse-on-trigger-when-expanded',
    converter: isNotFalse,
  },
  selectOnExpandClick: {
    attribute: 'select-on-expand-click',
    converter: isNotFalse,
  },
  doubleTapInterval: { type: Number, attribute: 'double-tap-interval' },
  showExpandAllButtons: {
    type: Boolean,
    attribute: 'show-expand-all-buttons',
  },
  animation: { attribute: false },
  respectReducedMotion: {
    attribute: 'respect-reduced-motion',
    converter: isNotFalse,
  },
  abortOnCollapse: { attribute: 'abort-on-collapse', converter: isNotFalse },
  autoExpandOnSelect: { type: String, attribute: 'auto-expand-on-select' },
  collapsePreviousOnSelect: {
    type: Boolean,
    attribute: 'collapse-previous-on-select',
  },
  resolvePath: { attribute: false },
  searchQuery: { type: String, attribute: 'search-query' },
  filterPredicate: { attribute: false },
  autoExpandOnSearch: {
    attribute: 'auto-expand-on-search',
    converter: isNotFalse,
  },
  restoreExpansionOnClear: {
    attribute: 'restore-expansion-on-clear',
    converter: isNotFalse,
  },
  expandMatchesSelf: { type: Boolean, attribute: 'expand-matches-self' },
  searchDebounce: { type: Number, attribute: 'search-debounce' },
  persistExpansion: { attribute: false },
  staleKeyPolicy: { type: String, attribute: 'stale-key-policy' },
};

/** The reactive properties of opening and closing. */
export class TreeViewExpandProperties extends TreeViewProperties {
  static override properties = {
    ...TreeViewProperties.properties,
    ...treeViewExpandOptions,
  };

  /** False hides the arrows. */
  declare showToggle: boolean | undefined;
  /** Size of the arrow. */
  declare toggleSize: 'small' | 'medium' | 'large' | undefined;
  /** Pixels of indentation per level. */
  declare indent: number | undefined;
  /** Called when the arrow of a node is clicked. */
  declare onToggleClick: ((key: string, event: MouseEvent) => void) | undefined;
  /** False leaves `*` without effect. */
  declare expandSiblingsOnAsterisk: boolean | undefined;
  /** Bulk changes fire the events of every node. */
  declare emitPerNodeEvents: boolean | undefined;
  /** What opens a node besides its arrow and the keys. */
  declare expandTrigger: WarTreeExpandTrigger | undefined;
  /** False makes the trigger only open. */
  declare collapseOnTriggerWhenExpanded: boolean | undefined;
  /** False keeps the selection when a click opens a node. */
  declare selectOnExpandClick: boolean | undefined;
  /** Milliseconds between the taps of a double tap; 300 by default. */
  declare doubleTapInterval: number | undefined;
  /** Buttons above the tree to open and close everything. */
  declare showExpandAllButtons: boolean | undefined;
  /** Animates the rows that open and close. */
  declare animation: boolean | WarTreeAnimation | undefined;
  /** False animates even when the user asks for less motion. */
  declare respectReducedMotion: boolean | undefined;
  /** False lets a load go on when its node is closed. */
  declare abortOnCollapse: boolean | undefined;
  /** Opens the path to nodes selected from outside. */
  declare autoExpandOnSelect:
    'none' | 'ancestors' | 'ancestorsAndSelf' | undefined;
  /** Closes what the previous selection had opened. */
  declare collapsePreviousOnSelect: boolean | undefined;
  /** Ancestor keys, from the root, of a node that is not loaded. */
  declare resolvePath:
    ((key: string) => Promise<readonly string[]>) | undefined;
  /** Opens the path to the matches and marks them. */
  declare searchQuery: string | undefined;
  /** Says what matches the search, instead of the label. */
  declare filterPredicate:
    ((item: WarTreeItem, query: string) => boolean) | undefined;
  /** False leaves the nodes as they are while searching. */
  declare autoExpandOnSearch: boolean | undefined;
  /** False keeps the nodes the search opened. */
  declare restoreExpansionOnClear: boolean | undefined;
  /** Opens the matching nodes too. */
  declare expandMatchesSelf: boolean | undefined;
  /** Milliseconds before a search is applied. */
  declare searchDebounce: number | undefined;
  /** Saves the open nodes in the storage of the browser. */
  declare persistExpansion: WarTreePersist | undefined;
  /** What happens to open keys that new data drops. */
  declare staleKeyPolicy: 'prune' | 'retain' | undefined;
}
