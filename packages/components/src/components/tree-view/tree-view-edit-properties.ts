import type { TemplateResult } from 'lit';
import type {
  WarTreeAnnouncements,
  WarTreeBlurAction,
  WarTreeDoubleClickAction,
  WarTreeEditableRule,
  WarTreeEditMessages,
  WarTreeEditorTemplate,
  WarTreeEditPersist,
  WarTreeEditRules,
  WarTreeEditSelection,
  WarTreeEditTrigger,
  WarTreeErrorContext,
  WarTreeNormalizeStep,
  WarTreeTabAction,
  WarTreeValidate,
  WarTreeValidateAsync,
} from './tree-view-edit-types.js';
import { TreeViewExpansion } from './tree-view-expansion.js';
import type { WarTreeItem } from './tree-view-types.js';

const callback = { attribute: false };
const createWordProperty = (attribute: string) => ({ type: String, attribute });

/** The properties of renaming in place. */
export abstract class TreeViewEditProperties extends TreeViewExpansion {
  static override properties = {
    ...TreeViewExpansion.properties,
    editable: { type: Boolean, reflect: true },
    editTriggers: {
      attribute: 'edit-triggers',
      converter: (value: string | null) => value?.split(/[\s,]+/) ?? ['f2'],
    },
    doubleClickAction: createWordProperty('double-click-action'),
    blurAction: createWordProperty('blur-action'),
    tabAction: createWordProperty('tab-action'),
    commitUnchanged: { type: Boolean, attribute: 'commit-unchanged' },
    editSelection: createWordProperty('edit-selection'),
    isNodeEditable: callback,
    readOnlyField: createWordProperty('read-only-field'),
    readOnlyIndicator: createWordProperty('read-only-indicator'),
    restoreFocus: createWordProperty('restore-focus'),
    validate: callback,
    validateOn: createWordProperty('validate-on'),
    editRules: callback,
    editNormalize: callback,
    messages: callback,
    validateAsync: callback,
    asyncValidateDebounce: {
      type: Number,
      attribute: 'async-validate-debounce',
    },
    asyncValidateTimeout: { type: Number, attribute: 'async-validate-timeout' },
    commitWhilePending: createWordProperty('commit-while-pending'),
    errorDisplay: createWordProperty('error-display'),
    errorTemplate: callback,
    invalidCommitAction: createWordProperty('invalid-commit-action'),
    editorTemplate: callback,
    editorFor: callback,
    editValueGetter: callback,
    editValueParser: callback,
    editValueSetter: callback,
    labelFormatter: callback,
    onEditPersist: callback,
    saveMode: createWordProperty('save-mode'),
    persistTimeout: { type: Number, attribute: 'persist-timeout' },
    newNodeDefaultLabel: createWordProperty('new-node-default-label'),
    newNodeCancelAction: createWordProperty('new-node-cancel-action'),
    announcements: createWordProperty('announcements'),
    announcementMaxLength: {
      type: Number,
      attribute: 'announcement-max-length',
    },
  };

  /** F2, or what `editTriggers` says, renames a node in place. */
  declare editable: boolean;
  declare editTriggers: readonly WarTreeEditTrigger[];
  /** What a double click does when it is a trigger. */
  declare doubleClickAction: WarTreeDoubleClickAction;
  declare blurAction: WarTreeBlurAction;
  declare tabAction: WarTreeTabAction;
  /** Commit even when the name did not change. */
  declare commitUnchanged: boolean;
  declare editSelection: WarTreeEditSelection;
  declare isNodeEditable: WarTreeEditableRule | undefined;
  /** Field that marks a node as read only. */
  declare readOnlyField: string;
  declare readOnlyIndicator: 'none' | 'icon' | 'dimmed';
  declare restoreFocus:
    | 'node'
    | 'none'
    | ((context: {
        nodeId: string;
        reason: string;
      }) => HTMLElement | string | null | undefined);
  declare validate: WarTreeValidate | undefined;
  declare validateOn: 'change' | 'commit';
  declare editRules: WarTreeEditRules | undefined;
  /** Steps applied before checking: not `normalize`, which elements already have. */
  declare editNormalize: readonly WarTreeNormalizeStep[];
  declare messages: WarTreeEditMessages | undefined;
  declare validateAsync: WarTreeValidateAsync | undefined;
  declare asyncValidateDebounce: number;
  /** Milliseconds before a check counts as failed; 0 waits for ever. */
  declare asyncValidateTimeout: number;
  declare commitWhilePending: 'wait' | 'block';
  declare errorDisplay: 'inline' | 'popover' | 'none' | 'custom';
  declare errorTemplate:
    ((context: WarTreeErrorContext) => TemplateResult) | undefined;
  declare invalidCommitAction: 'block' | 'revert' | 'allow-flagged';
  declare editorTemplate: WarTreeEditorTemplate | undefined;
  /** A template per node; `null` keeps the plain input. */
  declare editorFor:
    ((item: WarTreeItem) => WarTreeEditorTemplate | null) | undefined;
  declare editValueGetter: ((item: WarTreeItem) => unknown) | undefined;
  declare editValueParser:
    ((text: string, item: WarTreeItem) => unknown) | undefined;
  /** `false` refuses the change; an object replaces the node data. */
  declare editValueSetter:
    ((item: WarTreeItem, value: unknown) => unknown) | undefined;
  declare labelFormatter: ((item: WarTreeItem) => string) | undefined;
  declare onEditPersist: WarTreeEditPersist | undefined;
  declare saveMode: 'optimistic' | 'pessimistic';
  declare persistTimeout: number;
  declare newNodeDefaultLabel: string;
  declare newNodeCancelAction: 'remove' | 'keep';
  declare announcements: WarTreeAnnouncements;
  /** Names longer than this are cut in announcements. */
  declare announcementMaxLength: number;

  constructor() {
    super();
    this.editable = false;
    this.editTriggers = ['f2'];
    this.doubleClickAction = 'edit';
    this.blurAction = 'commit';
    this.tabAction = 'commit';
    this.commitUnchanged = false;
    this.editSelection = 'all';
    this.isNodeEditable = undefined;
    this.readOnlyField = '';
    this.readOnlyIndicator = 'icon';
    this.restoreFocus = 'node';
    this.validate = undefined;
    this.validateOn = 'change';
    this.editRules = undefined;
    this.editNormalize = [];
    this.messages = undefined;
    this.validateAsync = undefined;
    this.asyncValidateDebounce = 300;
    this.asyncValidateTimeout = 0;
    this.commitWhilePending = 'wait';
    this.errorDisplay = 'inline';
    this.errorTemplate = undefined;
    this.invalidCommitAction = 'block';
    this.editorTemplate = undefined;
    this.editorFor = undefined;
    this.editValueGetter = undefined;
    this.editValueParser = undefined;
    this.editValueSetter = undefined;
    this.labelFormatter = undefined;
    this.onEditPersist = undefined;
    this.saveMode = 'optimistic';
    this.persistTimeout = 0;
    this.newNodeDefaultLabel = '';
    this.newNodeCancelAction = 'remove';
    this.announcements = 'default';
    this.announcementMaxLength = 80;
  }
}
