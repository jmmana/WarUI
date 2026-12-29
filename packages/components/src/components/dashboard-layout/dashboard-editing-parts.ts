/** The optional pieces of the edit rules, each made only when its option is there. */
import { createDashboardAnnouncer } from './dashboard-editing-announcer.js';
import { createEditContent } from './dashboard-editing-content.js';
import { createLockIndicator } from './dashboard-editing-indicator.js';
import { createGridOverlay } from './dashboard-editing-overlay.js';
import {
  createEditSession,
  type DashboardSession,
} from './dashboard-editing-session.js';
import type { DashboardEditingOptions } from './dashboard-editing-types.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';

export interface DashboardParts {
  session: DashboardSession | undefined;
  announce(message: string, options?: { assertive?: boolean }): void;
  close(): void;
}

/** Creates the pieces the options ask for. */
export function createEditingParts(
  host: WarDashboardLayout,
  options: DashboardEditingOptions,
): DashboardParts {
  const { lockIndicator, editOverlay, announcer, renderEditContent } = options;
  const session =
    options.session &&
    createEditSession(host, options.session.autoCommit ?? true);
  const voice = announcer && createDashboardAnnouncer(host, announcer, options);
  const parts = [
    session,
    voice,
    lockIndicator && createLockIndicator(host, lockIndicator, options),
    editOverlay && createGridOverlay(host, editOverlay),
    createEditContent(host, renderEditContent),
  ];
  return {
    session,
    announce: (message, how) => voice?.announce(message, how),
    close: () => parts.forEach((part) => part?.close()),
  };
}
