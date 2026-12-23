import { WarDataListMessages } from './i18n.js';
import type { DataListHost } from './data-list-host.js';

/** Message catalogs shared by every list. */
export const DATA_LIST_CATALOGS = new WarDataListMessages();

/** The drag session in progress, shared by every list so a drag can cross lists. */
export const DATA_LIST_DRAG: { session?: DataListHost['dragState'] } = {};
