import type { WarTransferList } from './war-transfer-list.js';
import type { TransferModelInternals } from './transfer-host-model.js';
import type { TransferViewInternals } from './transfer-host-view.js';
import type { TransferTreeInternals } from './transfer-host-tree.js';
import type { TransferMemoInternals } from './transfer-host-memo.js';
import type { TransferLocaleInternals } from './transfer-host-locale.js';
import type { TransferDndInternals } from './transfer-host-dnd.js';

/** The WarTransferList instance seen with its private members. */
export type WarTransferListHost = Pick<WarTransferList, keyof WarTransferList> &
  TransferModelInternals &
  TransferViewInternals &
  TransferTreeInternals &
  TransferMemoInternals &
  TransferLocaleInternals &
  TransferDndInternals;

/** Returns the instance typed with its private members. */
export function getWarTransferListHost(element: WarTransferList): WarTransferListHost {
  return element as unknown as WarTransferListHost;
}
