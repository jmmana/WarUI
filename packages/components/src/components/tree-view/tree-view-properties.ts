import { WarElement } from '../../base/war-element.js';
import type {
  WarTreeCheckKey,
  WarTreeCheckMode,
  WarTreeCheckStrategy,
  WarTreeItem,
  WarTreeLoader,
  WarTreeMove,
  WarTreeMoveTargetPicker,
  WarTreeRenderer,
  WarTreeSelectionMode,
} from './tree-view-types.js';

/** The reactive properties of war-tree-view. */
export class TreeViewProperties extends WarElement {
  static override properties = {
    items: { attribute: false },
    keyField: { type: String, attribute: 'key-field' },
    labelField: { type: String, attribute: 'label-field' },
    childrenField: { type: String, attribute: 'children-field' },
    parentField: { type: String, attribute: 'parent-field' },
    loadChildren: { attribute: false },
    renderNode: { attribute: false },
    label: { type: String },
    selectionMode: { type: String, attribute: 'selection-mode' },
    selectedKeys: { attribute: false },
    defaultSelectedKeys: { attribute: false },
    expandedKeys: { attribute: false },
    defaultExpandedKeys: { attribute: false },
    defaultExpandDepth: { type: Number, attribute: 'default-expand-depth' },
    expandOnClick: { type: Boolean, attribute: 'expand-on-click' },
    checkboxes: { type: Boolean, reflect: true },
    checkMode: { type: String, attribute: 'check-mode' },
    checkedKeys: { attribute: false },
    defaultCheckedKeys: { attribute: false },
    checkStrategy: { type: String, attribute: 'check-strategy' },
    keyboardCheckKey: { type: String, attribute: 'keyboard-check-key' },
    lockedStateAffectsParent: {
      type: String,
      attribute: 'locked-state-affects-parent',
    },
    showIndeterminate: { type: Boolean, attribute: 'show-indeterminate' },
    checkedCount: { type: Boolean, attribute: 'checked-count' },
    reconcileOnModeChange: {
      type: Boolean,
      attribute: 'reconcile-on-mode-change',
    },
    radioDeselect: { type: Boolean, attribute: 'radio-deselect' },
    radioParents: { type: Boolean, attribute: 'radio-parents' },
    announceBulkChanges: {
      type: Boolean,
      attribute: 'announce-bulk-changes',
    },
    leafPredicate: { attribute: false },
    isNodeCheckable: { attribute: false },
    isNodeDisabled: { attribute: false },
    focusableWhenDisabled: {
      attribute: 'focusable-when-disabled',
      converter: (value: string | null) => value !== 'false',
    },
    filter: { type: String },
    virtual: { type: Boolean, reflect: true },
    reorderable: { type: Boolean, reflect: true },
    canDrop: { attribute: false },
    moveMode: { type: Boolean, attribute: 'move-mode', reflect: true },
    moveTargetPicker: { type: String, attribute: 'move-target-picker' },
    folderIcons: { type: Boolean, attribute: 'folder-icons' },
    disabled: { type: Boolean, reflect: true },
    name: { type: String, reflect: true },
    required: { type: Boolean, reflect: true },
  };

  /** Top-level nodes, or every node as a flat list when `parentField` is set. */
  declare items: readonly WarTreeItem[];
  /** Field that identifies a node. */
  declare keyField: string;
  /** Field with the text of a node. */
  declare labelField: string;
  /** Field with the children of a node. */
  declare childrenField: string;
  /** Field with the parent key; set it to give `items` as a flat list. */
  declare parentField: string;
  /** Loads the children of a node on its first expansion. */
  declare loadChildren: WarTreeLoader | undefined;
  /** Custom content of a node, in place of its label. */
  declare renderNode: WarTreeRenderer | undefined;
  /** Accessible name of the tree. */
  declare label: string;
  declare selectionMode: WarTreeSelectionMode;
  /** Controlled selection: set it and the tree only asks for changes. */
  declare selectedKeys: readonly string[] | undefined;
  declare defaultSelectedKeys: readonly string[] | undefined;
  /** Controlled expansion: set it and the tree only asks for changes. */
  declare expandedKeys: readonly string[] | ReadonlySet<string> | undefined;
  declare defaultExpandedKeys: readonly string[] | undefined;
  /** Levels open at first. */
  declare defaultExpandDepth: number;
  /** A click anywhere on a parent opens or closes it. */
  declare expandOnClick: boolean;
  declare checkboxes: boolean;
  /**
   * How a check spreads; the other modes are described by `WarTreeCheckMode`.
   * In `cascade` a parent follows its enabled children: a disabled, unchecked
   * one does not hold it back. In `down` checking or unchecking children never
   * changes their parent. Changing the mode keeps the stored checks as they
   * are, unless `reconcileOnModeChange` is set. `radio` uses the arrow keys of
   * any tree, not native radio groups: a tree has one tab stop and its arrows
   * walk every node, so they cannot also choose; Space does.
   */
  declare checkMode: WarTreeCheckMode;
  /** Controlled checks. */
  declare checkedKeys: readonly string[] | undefined;
  declare defaultCheckedKeys: readonly string[] | undefined;
  /** Which checked nodes are reported; the checks themselves do not change. */
  declare checkStrategy: WarTreeCheckStrategy;
  /** The key that checks the focused node. */
  declare keyboardCheckKey: WarTreeCheckKey;
  /** Whether locked children count for their parent. */
  declare lockedStateAffectsParent: 'count' | 'ignore';
  /** In `down` mode, shows an unchecked parent of checked nodes as mixed. */
  declare showIndeterminate: boolean;
  /** Says on each node how many of its descendants are checked. */
  declare checkedCount: boolean;
  /** Pushes checks down when `checkMode` changes to `cascade`. */
  declare reconcileOnModeChange: boolean;
  /** In `radio` mode, the chosen radio can be cleared. */
  declare radioDeselect: boolean;
  /** In `radio` mode, parents have radios too. */
  declare radioParents: boolean;
  /** Says how many nodes are checked after a method changes them. */
  declare announceBulkChanges: boolean;
  /** Says what `checkStrategy="child"` takes as a leaf. */
  declare leafPredicate: ((item: WarTreeItem) => boolean) | undefined;
  declare isNodeCheckable: ((item: WarTreeItem) => boolean) | undefined;
  /** Switches nodes off, with their descendants. */
  declare isNodeDisabled: ((item: WarTreeItem) => boolean) | undefined;
  /** Whether the arrow keys can land on disabled nodes. */
  declare focusableWhenDisabled: boolean;
  /** Shows only the nodes whose label holds this text, with their ancestors. */
  declare filter: string;
  /** Draws only the rows in view; turned on by itself past 500 rows. */
  declare virtual: boolean;
  /** Nodes can be moved by dragging them or with Alt and the arrow keys. */
  declare reorderable: boolean;
  /** Says whether a move is allowed. */
  declare canDrop: ((move: WarTreeMove) => boolean) | undefined;
  /**
   * Moving without dragging: a Move button above the tree, and Enter picks a
   * node up instead of activating it.
   */
  declare moveMode: boolean;
  /** `none` hides the move buttons, for an application that draws its own. */
  declare moveTargetPicker: WarTreeMoveTargetPicker;
  /** Draws folder and file icons on nodes that name none. */
  declare folderIcons: boolean;
  declare disabled: boolean;
  /** Form field name: submits the checked keys, or else the selected ones. */
  declare name: string;
  declare required: boolean;

  constructor() {
    super();
    this.items = [];
    this.keyField = 'id';
    this.labelField = 'label';
    this.childrenField = 'children';
    this.parentField = '';
    this.loadChildren = undefined;
    this.renderNode = undefined;
    this.label = '';
    this.selectionMode = 'single';
    this.selectedKeys = undefined;
    this.defaultSelectedKeys = undefined;
    this.expandedKeys = undefined;
    this.defaultExpandedKeys = undefined;
    this.defaultExpandDepth = 0;
    this.expandOnClick = false;
    this.checkboxes = false;
    this.checkMode = 'cascade';
    this.checkedKeys = undefined;
    this.defaultCheckedKeys = undefined;
    this.checkStrategy = 'all';
    this.keyboardCheckKey = 'space';
    this.lockedStateAffectsParent = 'count';
    this.showIndeterminate =
      this.checkedCount =
      this.reconcileOnModeChange =
      this.radioDeselect =
      this.radioParents =
      this.announceBulkChanges =
        false;
    this.leafPredicate = undefined;
    this.isNodeCheckable = undefined;
    this.isNodeDisabled = undefined;
    this.focusableWhenDisabled = true;
    this.filter = '';
    this.virtual = false;
    this.reorderable = false;
    this.canDrop = undefined;
    this.moveMode = false;
    this.moveTargetPicker = 'bar';
    this.folderIcons = false;
    this.disabled = false;
    this.name = '';
    this.required = false;
  }
}
