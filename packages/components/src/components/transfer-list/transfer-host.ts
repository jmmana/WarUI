import type { WarTransferList } from './war-transfer-list.js';
import type { TransferModelInternals } from './transfer-host-model.js';
import type { TransferViewInternals } from './transfer-host-view.js';
import type { TransferTreeInternals } from './transfer-host-tree.js';
import type { TransferMemoInternals } from './transfer-host-memo.js';
import type { TransferMessagesInternals } from './transfer-host-messages.js';
import type { TransferSelectionInternals } from './transfer-host-selection.js';
import type { TransferValidationInternals } from './transfer-host-validation.js';
import type { TransferFocusInternals } from './transfer-host-focus.js';
import type { TransferApiInternals } from './transfer-host-api.js';
import type { TransferDiagnosticsInternals } from './transfer-host-diagnostics.js';
import type { TransferDndInternals } from './transfer-host-dnd.js';
import type { TransferScrollInternals } from './transfer-host-scroll.js';
import type { TransferLoadingInternals } from './transfer-host-loading.js';
import type { TransferBaseInternals } from './transfer-host-base.js';

/** The WarTransferList instance seen with its private members. */
export type WarTransferListHost = Pick<WarTransferList, keyof WarTransferList> &
  TransferModelInternals &
  TransferViewInternals &
  TransferTreeInternals &
  TransferMemoInternals &
  TransferMessagesInternals &
  TransferSelectionInternals &
  TransferValidationInternals &
  TransferFocusInternals &
  TransferApiInternals &
  TransferDiagnosticsInternals &
  TransferDndInternals &
  TransferScrollInternals &
  TransferLoadingInternals &
  TransferBaseInternals;

/** Returns the instance typed with its private members. */
export function getWarTransferListHost(element: WarTransferList): WarTransferListHost {
  return element as unknown as WarTransferListHost;
}
