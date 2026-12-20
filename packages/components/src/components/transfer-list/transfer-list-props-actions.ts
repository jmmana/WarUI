import { type TransferDirection, type TransferCustomButton, type WarTransferListTemplateResult } from './transfer-list-api-types.js';
import { type TransferKey } from './transfer-model.js';
import { type TransferValidator, type TransferAsyncValidator } from './transfer-list-data-types.js';
import { type PropertyDeclarations } from 'lit';
import { TransferListStateProperties } from './transfer-list-props-state.js';

/** Declares the button, limit, validation and history properties of the transfer list. */
export class TransferListActionProperties extends TransferListStateProperties {
  static override properties: PropertyDeclarations = {
    transferOnDoubleClick: {
      type: Boolean,
      attribute: 'transfer-on-double-click',
    },
    doubleClickScope: { attribute: 'double-click-scope' },
    keyboardShortcuts: { type: Boolean, attribute: 'keyboard-shortcuts' },
    transferOnEnter: { type: Boolean, attribute: 'transfer-on-enter' },
    transferDirection: { attribute: 'transfer-direction' },
    showItemRemove: { type: Boolean, attribute: 'show-item-remove' },
    buttons: { attribute: false },
    buttonLabels: { attribute: false },
    showButtonTooltips: { type: Boolean, attribute: 'show-button-tooltips' },
    buttonPosition: { attribute: 'button-position', reflect: true },
    orientation: { reflect: true },
    disabledReasonField: { attribute: 'disabled-reason-field' },
    disabledField: { attribute: 'disabled-field' },
    lockedField: { attribute: 'locked-field' },
    lockedReasonField: { attribute: 'locked-reason-field' },
    isItemDisabled: { attribute: false },
    isItemLocked: { attribute: false },
    lockedSelectable: { type: Boolean, attribute: 'locked-selectable' },
    maxTargetItems: { type: Number, attribute: 'max-target-items' },
    minTargetItems: { type: Number, attribute: 'min-target-items' },
    serializeMode: { attribute: 'serialize-mode' },
    delimiter: {},
    valueKey: { attribute: 'value-key' },
    serializer: { attribute: false },
    minItems: { type: Number, attribute: 'min-items' },
    maxItems: { type: Number, attribute: 'max-items' },
    maxBehavior: { attribute: 'max-behavior' },
    showErrors: { type: Boolean, attribute: 'show-errors' },
    errorPlacement: { attribute: 'error-placement' },
    errorTemplate: { attribute: false },
    validators: { attribute: false },
    asyncValidators: { attribute: false },
    asyncDebounce: { type: Number, attribute: 'async-debounce' },
    validateOn: { attribute: 'validate-on' },
    showErrorsWhen: { attribute: 'show-errors-when' },
    initialValue: { attribute: false },
    dirtyCompare: { attribute: false },
    resetScope: { attribute: 'reset-scope' },
    readOnly: { type: Boolean, attribute: 'readonly', reflect: true },
    history: { type: Boolean },
    maxHistory: { type: Number, attribute: 'max-history' },
    coalesceMs: { type: Number, attribute: 'coalesce-ms' },
    showHistoryControls: { type: Boolean, attribute: 'show-history-controls' },
    undoShortcut: { type: Boolean, attribute: 'undo-shortcut' },
  };

  declare transferOnDoubleClick: boolean;

  declare doubleClickScope: 'item' | 'selection';

  declare keyboardShortcuts: boolean;

  declare transferOnEnter: boolean;

  declare transferDirection: 'both' | TransferDirection;

  declare showItemRemove: boolean;

  declare buttons: ReadonlyArray<string | TransferCustomButton> | undefined;

  declare buttonLabels: Record<string, string> | undefined;

  declare showButtonTooltips: boolean;

  declare buttonPosition: 'center' | 'top' | 'bottom';

  declare orientation: 'horizontal' | 'vertical';

  declare disabledField: string;

  declare disabledReasonField: string;

  declare lockedField: string;

  declare lockedReasonField: string;

  declare isItemDisabled: ((item: unknown) => boolean) | undefined;

  declare isItemLocked: ((item: unknown) => boolean) | undefined;

  declare lockedSelectable: boolean;

  declare maxTargetItems: number | undefined;

  declare minTargetItems: number | undefined;

  declare serializeMode: 'repeat' | 'delimited' | 'json';

  declare delimiter: string;

  declare valueKey: string | undefined;

  declare serializer:
    | ((
        keys: TransferKey[],
        ctx: { name: string; list: string },
      ) => Array<[string, string]>)
    | undefined;

  declare minItems: number | undefined;

  declare maxItems: number | undefined;

  declare maxBehavior: 'block' | 'allow';

  declare showErrors: boolean;

  declare errorPlacement: 'top' | 'bottom';

  declare errorTemplate:
    | ((e: { type: string; message: string }) => WarTransferListTemplateResult | string)
    | undefined;

  declare validators: readonly TransferValidator[] | undefined;

  declare asyncValidators: readonly TransferAsyncValidator[] | undefined;

  declare asyncDebounce: number;

  declare validateOn: 'change' | 'blur' | 'submit' | 'manual';

  declare showErrorsWhen: 'touched' | 'dirty' | 'submitted' | 'always';

  declare initialValue: unknown;

  declare dirtyCompare: ((a: unknown, b: unknown) => boolean) | undefined;

  declare resetScope: 'value' | 'all';

  declare readOnly: boolean;

  declare history: boolean;

  declare maxHistory: number;

  declare coalesceMs: number;

  declare showHistoryControls: boolean;

  declare undoShortcut: boolean;

  constructor() {
    super();
    this.transferOnDoubleClick = true;
    this.doubleClickScope = 'item';
    this.keyboardShortcuts = true;
    this.transferDirection = 'both';
    this.showButtonTooltips = true;
    this.buttonPosition = 'center';
    this.orientation = 'horizontal';
    this.disabledReasonField = 'disabledReason';
    this.disabledField = 'disabled';
    this.lockedField = 'locked';
    this.lockedReasonField = 'lockedReason';
    this.serializeMode = 'repeat';
    this.delimiter = ',';
    this.maxBehavior = 'block';
    this.showErrors = true;
    this.errorPlacement = 'bottom';
    this.asyncDebounce = 0;
    this.validateOn = 'change';
    this.showErrorsWhen = 'touched';
    this.resetScope = 'value';
    this.readOnly = false;
    this.history = false;
    this.maxHistory = 100;
    this.coalesceMs = 0;
    this.showHistoryControls = false;
    this.undoShortcut = true;
  }
}
