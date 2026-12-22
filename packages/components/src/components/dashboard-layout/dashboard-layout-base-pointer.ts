import type { DashboardItem, Drag } from './dashboard-layout-types.js';
import { DashboardLayoutBaseChanges } from './dashboard-layout-base-changes.js';
import type * as Pointer from './features/pointer.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';

/** Pointer drag and resize of the dashboard layout panels. */
export abstract class DashboardLayoutBasePointer extends DashboardLayoutBaseChanges {
  private tiles(): HTMLElement[] {
    return Array.from(this.renderRoot.querySelectorAll<HTMLElement>('.tile'));
  }


  private tileFor(id: string): HTMLElement | undefined {
    return this.tiles().find((tile) => tile.dataset.id === id);
  }


  private onPointerDown(
    event: PointerEvent,
    item: DashboardItem,
    mode: Drag['mode'],
  ): void {
    this.feature<typeof Pointer>('pointer')?.pointerDown(
      this as unknown as WarDashboardLayout,
      event,
      item,
      mode,
    );
  }
}
