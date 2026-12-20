import { type WarTransferTokenOverrides, type TransferClassName } from './transfer-theme.js';
import { type TransferTestIdPart, type TransferApi, type TransferListPlugin, type TransferMiddleware, type TransferChangeDetail } from './transfer-list-api-types.js';
import { type TransferMessages } from './transfer-messages.js';
import { type TransferBeforeHook, type TransferSelection } from './transfer-list-data-types.js';
import { type TransferIssue, type TransferKey } from './transfer-model.js';
import { type PropertyDeclarations } from 'lit';
import { TransferListViewBase } from './transfer-list-base-view.js';

/** Declares the theme, test, plugin and event properties of the transfer list. */
export class TransferListAppearanceProperties extends TransferListViewBase {
  static override properties: PropertyDeclarations = {
    dropIndicatorPosition: { attribute: 'drop-indicator-position' },
    theme: { reflect: true },
    size: { reflect: true },
    tokens: { attribute: false },
    classNames: { attribute: false },
    unstyled: { type: Boolean, reflect: true },
    animation: { reflect: true },
    animationStagger: { type: Number, attribute: 'animation-stagger' },
    forceState: { attribute: 'force-state', reflect: true },
    testIdPrefix: { attribute: 'test-id-prefix' },
    testIds: { attribute: false },
    testMode: { type: Boolean, attribute: 'test-mode', reflect: true },
    idPrefix: { attribute: 'id-prefix' },
    devWarnings: { attribute: 'dev-warnings' },
    onDevWarning: { attribute: false },
    onReady: { attribute: false },
    plugins: { attribute: false },
    middleware: { attribute: false },
    transferTimeout: { type: Number, attribute: 'transfer-timeout' },
    overflowPolicy: { attribute: 'overflow-policy' },
    showCapacity: { type: Boolean, attribute: 'show-capacity' },
    transferPending: {
      type: Boolean,
      reflect: true,
      attribute: 'transfer-pending',
    },
    pendingIndicator: { type: Boolean, attribute: 'pending-indicator' },
    preserveSelectionOnFilter: {
      type: Boolean,
      attribute: 'preserve-selection-on-filter',
    },
    showHiddenSelectionHint: {
      type: Boolean,
      attribute: 'show-hidden-selection-hint',
    },
    moveHiddenSelected: { type: Boolean, attribute: 'move-hidden-selected' },
    messages: { attribute: false },
    beforeTransfer: { attribute: false },
    onValueChange: { attribute: false },
    onSelectionChange: { attribute: false },
    onBeforeTransfer: { attribute: false },
    onAfterTransfer: { attribute: false },
    onLimitReached: { attribute: false },
    onDataError: { attribute: false },
    onMissingKeys: { attribute: false },
    onItemDoubleClick: { attribute: false },
    onItemRemove: { attribute: false },
    onValidityChange: { attribute: false },
    onTransferRejected: { attribute: false },
    onKeyboardTransfer: { attribute: false },
    onDisabledItemClick: { attribute: false },
  };

  declare dropIndicatorPosition: 'block' | 'inline-start';

  declare theme: string | undefined;

  declare size: 'sm' | 'md' | 'lg';

  declare tokens: WarTransferTokenOverrides | undefined;

  declare classNames: Partial<Record<string, TransferClassName>> | undefined;

  declare unstyled: boolean;

  declare animation: 'none' | 'fade' | 'slide' | 'scale';

  declare animationStagger: number;

  declare forceState: string | undefined;

  declare testIdPrefix: string | undefined;

  declare testIds: Partial<Record<TransferTestIdPart, string>> | undefined;

  declare testMode: boolean;

  declare idPrefix: string | undefined;

  declare devWarnings: 'console' | 'silent' | 'throw';

  declare onDevWarning:
    ((w: { code: string; message: string; url: string }) => void) | undefined;

  declare onReady: ((api: TransferApi) => void) | undefined;

  declare plugins: readonly TransferListPlugin[] | undefined;

  declare middleware:
    | Partial<Record<'validate' | 'transform' | 'commit', TransferMiddleware[]>>
    | undefined;

  declare transferTimeout: number;

  declare onThemeChange:
    | ((detail: {
        theme: string | undefined;
        resolved: string | undefined;
      }) => void)
    | undefined;

  declare onTransferAnimationEnd:
    ((detail: { count: number }) => void) | undefined;

  declare overflowPolicy: 'truncate' | 'reject';

  declare showCapacity: boolean;

  declare transferPending: boolean;

  declare pendingIndicator: boolean;

  declare preserveSelectionOnFilter: boolean;

  declare showHiddenSelectionHint: boolean;

  declare moveHiddenSelected: boolean;

  declare messages: Partial<TransferMessages> | undefined;

  declare beforeTransfer: TransferBeforeHook | undefined;

  declare onValueChange:
    ((value: unknown, detail: TransferChangeDetail) => void) | undefined;

  declare onSelectionChange:
    | ((selection: TransferSelection, detail: Record<string, unknown>) => void)
    | undefined;

  declare onBeforeTransfer: TransferBeforeHook | undefined;

  declare onAfterTransfer: ((detail: TransferChangeDetail) => void) | undefined;

  declare onLimitReached:
    ((detail: Record<string, unknown>) => void) | undefined;

  declare onDataError:
    ((detail: { issues: TransferIssue[] }) => void) | undefined;

  declare onMissingKeys: ((keys: TransferKey[]) => void) | undefined;

  declare onItemDoubleClick:
    ((key: TransferKey, side: string) => void) | undefined;

  declare onItemRemove: ((key: TransferKey) => void) | undefined;

  declare onValidityChange: ((valid: boolean) => void) | undefined;

  declare onTransferRejected:
    ((detail: Record<string, unknown>) => void) | undefined;

  declare onKeyboardTransfer:
    ((detail: Record<string, unknown>) => void) | undefined;

  declare onDisabledItemClick:
    ((key: TransferKey, reason: string | undefined) => void) | undefined;

  filterCalls = 0;

  constructor() {
    super();
    this.dropIndicatorPosition = 'block';
    this.theme = 'inherit';
    this.size = 'md';
    this.unstyled = false;
    this.animation = 'none';
    this.animationStagger = 20;
    this.testMode = false;
    this.devWarnings = 'console';
    this.transferTimeout = 10000;
    this.overflowPolicy = 'truncate';
    this.transferPending = false;
    this.preserveSelectionOnFilter = true;
  }
}
