/** What the edit rules offer about the layout itself: dirty, store, read back, say. */
import {
  applyDashboardDocument,
  getDashboardDocument,
  type DashboardDocument,
  type DashboardRestoreResult,
} from './dashboard-editing-layout.js';
import type { DashboardParts } from './dashboard-editing-parts.js';
import type { Mode } from './dashboard-editing-types.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';

export abstract class DashboardEditingData {
  protected abstract readonly parts: DashboardParts;

  constructor(protected readonly host: WarDashboardLayout) {}

  abstract applyMode(mode: Mode): Promise<boolean>;

  get isDirty(): boolean {
    return !!this.parts.session?.isDirty();
  }

  serialize(options?: { includeMode?: boolean }): DashboardDocument {
    return getDashboardDocument(this.host, options?.includeMode);
  }

  restore(input: unknown): DashboardRestoreResult {
    const result = applyDashboardDocument(this.host, input);
    if (result.ok && result.mode) void this.applyMode(result.mode);
    return result;
  }

  announce(message: string, options?: { assertive?: boolean }): void {
    this.parts.announce(message, options);
  }
}
