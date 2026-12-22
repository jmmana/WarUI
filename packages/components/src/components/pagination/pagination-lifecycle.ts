import type { PaginationHost } from './pagination-host.js';

/** Restores the saved page and reads the URL after the first render. */
export function firstUpdated(host: PaginationHost): void {
  host.restore();
  host.readUrl();
}
