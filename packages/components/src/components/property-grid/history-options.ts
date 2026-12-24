/** `history` as options, however it was written. */
import type { WarPropertyHistoryOptions } from './property-grid-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';

const NONE: WarPropertyHistoryOptions = {};

/** The options of `history`; none for `true`, `false` or nothing. */
export const getHistoryOptions = ({
  history,
}: WarPropertyGrid): WarPropertyHistoryOptions =>
  typeof history === 'object' && history ? history : NONE;

/** False after `history: false` or `history.enabled: false`. */
export const hasHistory = (host: WarPropertyGrid): boolean =>
  host.history !== false && getHistoryOptions(host).enabled !== false;

/** True when there are buttons to draw: all of them, or undo and redo. */
export const hasToolbar = (host: WarPropertyGrid): boolean =>
  host.toolbar ||
  Boolean(getHistoryOptions(host).showToolbar && hasHistory(host));
