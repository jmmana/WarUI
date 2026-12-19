import type { PaginationHost } from './pagination-host.js';
import type { WarPagination } from './war-pagination.js';

/** Executes firstUpdated for WarPagination. */
export function firstUpdated(host: PaginationHost): void {
  host.restore();
  host.readUrl();
}
