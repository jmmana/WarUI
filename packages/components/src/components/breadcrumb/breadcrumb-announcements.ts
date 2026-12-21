import type { BreadcrumbHost } from './breadcrumb-host.js';

/** Executes announceChange for WarBreadcrumb. */
export function emitChangeAnnouncement(host: BreadcrumbHost, text: string): void {
  host.announcement = text;
}
