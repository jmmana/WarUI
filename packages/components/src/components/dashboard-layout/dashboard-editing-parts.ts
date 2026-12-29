/** The optional pieces of the edit rules, each made only when its option is there. */
import { createLockIndicator } from './dashboard-editing-indicator.js';
import type { DashboardEditingOptions } from './dashboard-editing-types.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';

export interface DashboardParts {
  close(): void;
}

/** Creates the pieces the options ask for. */
export function createEditingParts(
  host: WarDashboardLayout,
  options: DashboardEditingOptions,
): DashboardParts {
  const parts: { close(): void }[] = [];
  const { lockIndicator } = options;
  if (lockIndicator)
    parts.push(createLockIndicator(host, lockIndicator, options));
  return { close: () => parts.forEach((part) => part.close()) };
}
