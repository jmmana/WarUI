import type { WarFeatureController } from '../../base/features.js';
import { devWarn } from '../../base/dev-warn.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';
import type { DashboardItem, Drag, View } from './dashboard-layout-types.js';
import { closeDrag, type DragHost } from './drag-session.js';
import { createController as createEdgeController } from './dashboard-resize-edges.js';

/** The members of the element this controller reads. */
interface Internals {
  drag: Drag | null;
  canDrag(item: DashboardItem): boolean;
  canResize(item: DashboardItem): boolean;
  view?: View;
  declared(): DashboardItem[];
  setProperties(el: HTMLElement, item: Drag['target'], geometry: View['geometry']): void;
  tileFor(id: string): HTMLElement | undefined;
  commitEdit(): void;
  revertEdit(): void;
}

/**
 * Ends a running move or resize before an edit session does: its events carry
 * the layout that stays, not the preview. Drags exist only once this part is
 * loaded, so the first load pays nothing for it.
 */
function handleSessionEnds(host: WarDashboardLayout): void {
  const self = host as unknown as Internals;
  for (const name of ['commitEdit', 'revertEdit'] as const) {
    const end = self[name].bind(host);
    self[name] = () => {
      closeDrag(host as unknown as DragHost, false);
      end();
    };
  }
}

/** True when the panel of a running move or resize may no longer do it. */
function isDragRevoked(self: Internals, drag: Drag): boolean {
  const item = self.declared().find((p) => p.id === drag.id);
  if (!item) return true;
  return drag.mode === 'move' ? !self.canDrag(item) : !self.canResize(item);
}

/** True when two static panels share a cell. */
function hasStaticOverlap(panels: DashboardItem[]): boolean {
  const fixed = panels.filter((p) => p.static);
  return fixed.some((a, i) =>
    fixed
      .slice(i + 1)
      .some(
        (b) =>
          a.x < b.x + b.w &&
          b.x < a.x + a.w &&
          a.y < b.y + b.h &&
          b.y < a.y + a.h,
      ),
  );
}

/** Anything but `edit` has always meant `view`; the warning says a page asked for something else. */
function handleModeRequest(event: Event): void {
  const { to } = (event as CustomEvent<{ to: string }>).detail;
  if (to !== 'edit' && to !== 'view')
    devWarn('dashboard-layout', `invalid mode "${to}"`);
}

/** Keeps a running move or resize in step with the element, and warns about static panels that overlap. */
class EditGuard implements WarFeatureController {
  private checked: unknown;

  constructor(private readonly host: WarDashboardLayout) {
    host.addEventListener('war-before-mode-change', handleModeRequest);
    handleSessionEnds(host);
  }

  hostUpdated(): void {
    const self = this.host as unknown as Internals;
    if (this.checked !== this.host.items) {
      this.checked = this.host.items;
      if (hasStaticOverlap(self.declared()))
        devWarn('dashboard-layout', 'static panels overlap; one is moved');
    }
    const drag = self.drag;
    if (!drag) return;
    if (isDragRevoked(self, drag)) {
      closeDrag(this.host as unknown as DragHost, false);
      return;
    }
    const holder =
      this.host.shadowRoot!.querySelector<HTMLElement>('.placeholder');
    if (holder) self.setProperties(holder, drag.target, self.view!.geometry);
    // A keyboard move that changes the reading order moves the node, which drops its focus.
    if (drag.keyboard) self.tileFor(drag.id)?.focus();
  }
}

/** Creates the controllers of edit mode: the guard and the edge handles. */
export function createController(
  host: WarDashboardLayout,
): WarFeatureController {
  const parts = [new EditGuard(host), createEdgeController(host)];
  return { hostUpdated: () => parts.forEach((p) => p.hostUpdated?.()) };
}
