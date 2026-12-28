import type { WarFeatureController } from '../../base/features.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';
import type { DashboardItem } from './dashboard-layout-types.js';

/** The members of the element this controller reads. */
interface Internals {
  view?: { items: DashboardItem[] };
  canResize(item: DashboardItem): boolean;
  onPointerDown(e: PointerEvent, item: DashboardItem, mode: 'resize'): void;
  text(key: string, values: Record<string, string>): string;
}

/** Adds the right and bottom edge handles `resizeHandles` asks for, and hides the corner without `se`. */
class EdgeController implements WarFeatureController {
  constructor(private readonly host: WarDashboardLayout) {}

  hostUpdated(): void {
    const wanted = this.host.resizeHandles ?? ['se'];
    const self = this.host as unknown as Internals;
    const tiles = this.host.shadowRoot!.querySelectorAll<HTMLElement>('.tile');
    for (const tile of tiles) {
      const item = self.view?.items.find((p) => p.id === tile.dataset['id']);
      const corner = tile.querySelector<HTMLElement>(
        '.handle:not([data-edge])',
      );
      corner?.toggleAttribute('hidden', !wanted.includes('se'));
      for (const edge of ['e', 's'] as const) {
        const old = tile.querySelector(`.handle[data-edge='${edge}']`);
        const needed = wanted.includes(edge) && item && self.canResize(item);
        if (!needed) old?.remove();
        else if (!old) tile.append(this.createHandle(item.id, edge));
      }
    }
  }

  private createHandle(id: string, edge: 'e' | 's'): HTMLElement {
    const self = this.host as unknown as Internals;
    const button = this.host.ownerDocument.createElement('button');
    button.type = 'button';
    button.className = `handle war-dash__handle--${edge}`;
    button.setAttribute('part', 'handle');
    button.dataset['edge'] = edge;
    button.tabIndex = -1;
    const item = self.view!.items.find((p) => p.id === id)!;
    button.ariaLabel = self.text('dashHandle', { title: item.title ?? id });
    button.addEventListener('pointerdown', (event) => {
      // The item as it is now: it moves and changes after the handle is made.
      const now = self.view?.items.find((p) => p.id === id);
      if (now) self.onPointerDown(event, now, 'resize');
    });
    return button;
  }
}

/** Creates the controller of the edge handles. */
export function createController(
  host: WarDashboardLayout,
): WarFeatureController {
  return new EdgeController(host);
}
