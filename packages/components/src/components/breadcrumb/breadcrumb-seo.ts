import { buildJsonLd, formatTitle } from './breadcrumb-data.js';
import type { BreadcrumbHost } from './breadcrumb-host.js';

/** Executes getStructuredData for WarBreadcrumb. */
export function getStructuredData(host: BreadcrumbHost): Record<string, unknown> {
  return buildJsonLd(host.model);
}

/** Executes getTitle for WarBreadcrumb. */
export function getTitle(host: BreadcrumbHost): string {
  return formatTitle(host.model, host.titleTemplate, host.titleSeparator);
}
