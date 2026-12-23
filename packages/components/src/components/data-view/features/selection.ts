/**
 * Selection, activation, bulk actions and the context menu: loaded with
 * `selectionOptions`, or a `selectionMode` other than `multi`.
 *
 * Each module registers itself as it evaluates; taking one value from each by
 * name is what keeps it in a bundle. The order matters: the kept and persisted
 * selection wrap the `syncSelection` registered before them.
 */
import { syncSelection } from '../selection-sync.js';
import { handleRowClick } from '../selectionactivate.js';
import { selectKeys } from '../selectionapi.js';
import { confirmBulkAction } from '../selectionbulk-confirm.js';
import { pruneSelection } from '../selectionkeep.js';
import { rowTabindex } from '../selectionkeys.js';
import { atLimit } from '../selectionlimit.js';
import { openContextMenu } from '../selectionmenu.js';
import { syncPersistence } from '../selectionpersist.js';
import { selectGroup } from '../groupselect.js';

/** One value of every module of the feature. */
export const selectionParts = [
  syncSelection,
  handleRowClick,
  selectKeys,
  confirmBulkAction,
  pruneSelection,
  rowTabindex,
  atLimit,
  openContextMenu,
  syncPersistence,
  selectGroup,
] as const;
