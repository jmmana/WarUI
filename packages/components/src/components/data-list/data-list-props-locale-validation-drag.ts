import type { PropertyDeclarations } from 'lit';
import type { WarDataListPeer } from './war-data-list.js';
import { DataListPropsPagingKeyboardState } from './data-list-props-paging-keyboard-state.js';
import type { WarDataListEditContext,WarDataListGroupHeaderContext } from './data-list-types.js';
import { type WarDataListConflict,type WarDataListValidators } from './editing.js';
import type { WarDataListGroupSpec } from './grouping.js';
import { type WarDataListCatalog } from './i18n.js';
import type { WarDataListBatchSyncHandlerType,WarDataListConflictResolverType,WarDataListExternalDropParserType,WarDataListItem,WarDataListKey,WarDataListSyncHandlerType,WarDataListTemplateResult,WarDataListTransformOnTransferType } from './types.js';

export class DataListPropsLocaleValidationDrag extends DataListPropsPagingKeyboardState {
  static override properties: PropertyDeclarations = {
    numberingSystem: { attribute: 'numbering-system' },
    timeZone: { attribute: 'time-zone' },
    calendar: { attribute: 'calendar' },
    hourCycle: { attribute: 'hour-cycle' },
    messageLoader: { attribute: false },
    missingMessageHandler: { attribute: false },
    pseudoLocale: { attribute: false },
    bidiIsolation: { type: Boolean, attribute: 'bidi-isolation' },
    editable: { type: Boolean },
    editTrigger: { attribute: 'edit-trigger' },
    editField: { attribute: 'edit-field' },
    editTemplate: { attribute: false },
    editMode: { attribute: 'edit-mode' },
    validators: { attribute: false },
    validateOn: { attribute: 'validate-on' },
    asyncDebounceMs: { type: Number, attribute: 'async-debounce-ms' },
    newItemFactory: { attribute: false },
    addPosition: { attribute: 'add-position' },
    removeOnCancelIfNew: {
      type: Boolean,
      attribute: 'remove-on-cancel-if-new',
    },
    deleteConfirmation: { attribute: false },
    undoToastMs: { type: Number, attribute: 'undo-toast-ms' },
    deleteKey: { attribute: 'delete-key' },
    historyLimit: { type: Number, attribute: 'history-limit' },
    reorderable: { type: Boolean },
    dragHandle: { type: Boolean, attribute: 'drag-handle' },
    canDragItem: { attribute: false },
    keyboardMove: { type: Boolean, attribute: 'keyboard-move' },
    insertShortcuts: { type: Boolean, attribute: 'insert-shortcuts' },
    announcements: { attribute: false },
    dropIndicator: { type: Boolean, attribute: 'drop-indicator' },
    dropIndicatorTemplate: { attribute: false },
    autoScroll: { type: Boolean, attribute: 'auto-scroll' },
    autoScrollEdgePx: { type: Number, attribute: 'auto-scroll-edge-px' },
    autoScrollMaxSpeed: { type: Number, attribute: 'auto-scroll-max-speed' },
    multiDrag: { type: Boolean, attribute: 'multi-drag' },
    dragGroup: { attribute: 'drag-group' },
    dropEffect: { attribute: 'drop-effect' },
    transformOnTransfer: { attribute: false },
    canDrop: { attribute: false },
    maxItems: { type: Number, attribute: 'max-items' },
    rejectionMessage: { attribute: 'rejection-message' },
    transferPair: { attribute: false },
    commitMode: { attribute: 'commit-mode' },
    syncHandler: { attribute: false },
    batchSyncHandler: { attribute: false },
    optimistic: { type: Boolean },
    dirtyIndicator: { type: Boolean, attribute: 'dirty-indicator' },
    versionField: { attribute: 'version-field' },
    conflictResolver: { attribute: false },
    conflictTemplate: { attribute: false },
    acceptExternal: { type: Boolean, attribute: 'accept-external' },
    externalDropParser: { attribute: false },
    dragExportFormats: { attribute: false },
    groupBy: { attribute: false },
    groupHeaderLabel: { attribute: false },
    emptyGroupLabel: { attribute: 'empty-group-label' },
    emptyGroupPosition: { attribute: 'empty-group-position' },
    groupOrder: { attribute: 'group-order' },
    groupComparator: { attribute: false },
    itemComparator: { attribute: false },
    groupHeaderTemplate: { attribute: false },
    stickyGroupHeaders: { type: Boolean, attribute: 'sticky-group-headers' },
  };

  declare numberingSystem?: string;

  declare timeZone?: string;

  declare calendar?: string;

  declare hourCycle?: 'h11' | 'h12' | 'h23' | 'h24';

  declare messageLoader?: (locale: string) => Promise<WarDataListCatalog>;

  declare missingMessageHandler?: (key: string, locale: string) => void;

  declare pseudoLocale?: boolean | { expansion?: number; forceRtl?: boolean };

  declare bidiIsolation: boolean;

  declare editable: boolean;

  declare editTrigger: 'dblclick' | 'click' | 'f2' | 'enter' | 'manual';

  declare editField?: string;

  declare editTemplate?: (
    draft: WarDataListItem,
    context: WarDataListEditContext,
  ) => WarDataListTemplateResult | string;

  declare editMode: 'inline' | 'form';

  declare validators?: WarDataListValidators;

  declare validateOn: 'input' | 'blur' | 'commit';

  declare asyncDebounceMs: number;

  declare newItemFactory?: () => Record<string, unknown>;

  declare addPosition: 'start' | 'end';

  declare removeOnCancelIfNew: boolean;

  declare deleteConfirmation?:
    boolean | ((keys: WarDataListKey[]) => boolean | Promise<boolean>);

  declare undoToastMs: number;

  declare deleteKey: string;

  declare historyLimit: number;

  declare reorderable: boolean;

  declare dragHandle: boolean;

  declare canDragItem?: (item: unknown, index: number) => boolean;

  declare keyboardMove: boolean;

  declare insertShortcuts: boolean;

  declare announcements?: (move: {
    key: WarDataListKey;
    from: number;
    to: number;
    total: number;
  }) => string;

  declare dropIndicator: boolean;

  declare dropIndicatorTemplate?: (context: {
    index: number;
    allowed: boolean;
  }) => WarDataListTemplateResult | string;

  declare autoScroll: boolean;

  declare autoScrollEdgePx: number;

  declare autoScrollMaxSpeed: number;

  declare multiDrag: boolean;

  declare dragGroup?: string;

  declare dropEffect: 'move' | 'copy';

  declare transformOnTransfer?: WarDataListTransformOnTransferType;

  declare canDrop?: (context: {
    items: unknown[];
    target: number;
    sourceGroup?: string;
  }) => boolean | string;

  declare maxItems?: number;

  declare rejectionMessage?: string;

  declare transferPair?: WarDataListPeer;

  declare commitMode: 'immediate' | 'batch';

  declare syncHandler?: WarDataListSyncHandlerType;

  declare batchSyncHandler?: WarDataListBatchSyncHandlerType;

  declare optimistic: boolean;

  declare dirtyIndicator: boolean;

  declare versionField?: string;

  declare conflictResolver?: WarDataListConflictResolverType;

  declare conflictTemplate?: (
    conflict: WarDataListConflict<WarDataListItem>,
    resolve: (resolution: 'keep-local' | 'keep-server' | 'merge') => void,
  ) => WarDataListTemplateResult | string;

  declare acceptExternal: boolean;

  declare externalDropParser?: WarDataListExternalDropParserType;

  declare dragExportFormats?: ('json' | 'text' | 'csv')[];

  declare groupBy?: WarDataListGroupSpec | WarDataListGroupSpec[] | null;

  declare groupHeaderLabel?: (
    key: unknown,
    field: string | undefined,
  ) => string;

  declare emptyGroupLabel: string;

  declare emptyGroupPosition: 'first' | 'last' | 'sorted';

  declare groupOrder: 'asc' | 'desc' | 'none';

  declare groupComparator?: (
    a: { key: unknown; label: string },
    b: { key: unknown; label: string },
  ) => number;

  declare itemComparator?: (a: unknown, b: unknown) => number;

  declare groupHeaderTemplate?: (
    context: WarDataListGroupHeaderContext,
  ) => WarDataListTemplateResult | string;

  declare stickyGroupHeaders: boolean;

  constructor() {
    super();
    this.bidiIsolation = false;
    this.editable = false;
    this.editTrigger = 'dblclick';
    this.editMode = 'inline';
    this.validateOn = 'commit';
    this.asyncDebounceMs = 300;
    this.addPosition = 'end';
    this.removeOnCancelIfNew = true;
    this.undoToastMs = 0;
    this.deleteKey = 'Delete';
    this.historyLimit = 0;
    this.reorderable = false;
    this.dragHandle = false;
    this.keyboardMove = false;
    this.insertShortcuts = false;
    this.dropIndicator = true;
    this.autoScroll = true;
    this.autoScrollEdgePx = 48;
    this.autoScrollMaxSpeed = 20;
    this.multiDrag = false;
    this.dropEffect = 'move';
    this.commitMode = 'immediate';
    this.optimistic = true;
    this.dirtyIndicator = false;
    this.acceptExternal = false;
    this.emptyGroupLabel = 'Ungrouped';
    this.emptyGroupPosition = 'last';
    this.groupOrder = 'none';
    this.stickyGroupHeaders = true;
  }
}
