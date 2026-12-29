/**
 * An edit session: what the layout was on the way in, whether it differs, and
 * Save or Cancel. The element's own `beginEdit` snapshot is used for Cancel;
 * the session adds the panels added or removed, the flags and the diff.
 */
import type { ReactiveController } from 'lit';
import {
  computePanelChanges,
  type DashboardPanelChange,
} from './dashboard-editing-diff.js';
import { getSpeaker } from './dashboard-editing-messages.js';
import type { DashboardItem } from './dashboard-layout-types.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';

/** The members of the element a session reads and writes. */
interface SessionHost {
  items: DashboardItem[];
  snapshot: unknown;
  declared(): DashboardItem[];
}

export interface DashboardSession {
  /** True while the layout differs from the one on the way in. */
  isDirty(): boolean;
  close(): void;
}

class EditSession implements ReactiveController, DashboardSession {
  private entry: { layout: DashboardItem[]; panels: DashboardItem[] } | null =
    null;
  private isReportedDirty = false;
  private readonly abort = new AbortController();

  constructor(
    private readonly host: WarDashboardLayout,
    private readonly isAutoCommit: boolean,
  ) {
    const self = host as unknown as SessionHost & { beginEdit?(): void };
    const base = Object.getPrototypeOf(host) as { beginEdit(): void };
    // Before the element sets `editable`, so nothing is missed.
    self.beginEdit = () => {
      this.create();
      base.beginEdit.call(host);
    };
    const on = (type: string, handle: (event: Event) => void) =>
      host.addEventListener(type, handle, {
        capture: true,
        signal: this.abort.signal,
      });
    on('war-edit-mode-change', () => this.handleModeChange());
    on('war-edit-commit', (event) => this.handleCommit(event));
    on('war-edit-revert', () => this.handleRevert());
    host.addController(this);
    if (host.mode === 'edit') this.handleModeChange();
  }

  isDirty(): boolean {
    const { entry } = this;
    return (
      !!entry &&
      computePanelChanges(entry.layout, this.host.getLayout()).length > 0
    );
  }

  hostUpdated(): void {
    this.syncDirty();
  }

  close(): void {
    this.host.removeController(this);
    this.abort.abort();
    delete (this.host as unknown as { beginEdit?: unknown }).beginEdit;
  }

  private create(): void {
    const self = this.host as unknown as SessionHost;
    this.entry ??= {
      layout: this.host.getLayout().map((panel) => ({ ...panel })),
      panels: self.declared().map((panel) => ({ ...panel })),
    };
  }

  private handleModeChange(): void {
    const self = this.host as unknown as SessionHost;
    if (this.host.mode === 'edit') {
      this.create();
      // Entered without `beginEdit`: the element needs its snapshot for Cancel.
      if (!self.snapshot) this.host.beginEdit();
    } else if (this.entry) {
      // Left without Save or Cancel.
      if (this.isAutoCommit) this.host.commitEdit();
      else this.host.revertEdit();
    }
  }

  private handleCommit(event: Event): void {
    const detail = (event as CustomEvent<{ changes?: DashboardPanelChange[] }>)
      .detail;
    detail.changes = computePanelChanges(
      this.entry?.layout ?? [],
      this.entry ? this.host.getLayout() : [],
    );
    this.entry = null;
    this.syncDirty();
  }

  private handleRevert(): void {
    const { entry } = this;
    this.entry = null;
    // Added and removed panels and every flag, which the element leaves.
    if (entry) (this.host as unknown as SessionHost).items = entry.panels;
    this.syncDirty();
  }

  private syncDirty(): void {
    const isDirty = this.isDirty();
    if (isDirty === this.isReportedDirty) return;
    this.isReportedDirty = isDirty;
    const speaker = getSpeaker(this.host);
    speaker.speak(speaker.text(isDirty ? 'dashDirty' : 'dashClean'));
    this.host.dispatchEvent(
      new CustomEvent('war-dirty-change', {
        detail: { isDirty },
        bubbles: true,
        composed: true,
      }),
    );
  }
}

/** Creates the edit session of a dashboard. */
export function createEditSession(
  host: WarDashboardLayout,
  isAutoCommit: boolean,
): DashboardSession {
  return new EditSession(host, isAutoCommit);
}
