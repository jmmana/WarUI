/**
 * The state, export, clipboard, link and print code: loaded with
 * `stateOptions`, or by the first call of one of their methods.
 *
 * Each module registers itself as it evaluates; taking one value from each by
 * name is what keeps it in a bundle. The XLSX writer is not here: an export
 * fetches it.
 */
import { copySelection } from '../clipboard.js';
import { exportData } from '../exportdata.js';
import { getViewState } from '../groupexport.js';
import { formatCell } from '../i18nformat-values.js';
import { getPageInfo } from '../paging-render.js';
import { getScrollState } from '../scrollrestore.js';
import { getState } from '../state.js';
import { createDataBus } from '../statebus.js';
import { listViews } from '../statesaved.js';
import { getItemLink } from '../stateitems.js';
import { getShareLink } from '../statelink.js';
import { webStorageAdapter } from '../statepersist.js';
import { writeUrl } from '../stateurl.js';
import { printView } from '../themeprint.js';

/** One value of every module of the feature. */
export const stateParts = [
  copySelection,
  exportData,
  getViewState,
  formatCell,
  getPageInfo,
  getScrollState,
  getState,
  createDataBus,
  listViews,
  getItemLink,
  getShareLink,
  webStorageAdapter,
  writeUrl,
  printView,
] as const;
