import type { PaginationHost } from './pagination-host.js';

/** Executes firstUpdated for WarPagination. @exception default-path */
export function firstUpdated(host: PaginationHost): void {
  host.restore();
  host.readUrl();
}
