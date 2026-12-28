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
    const edges = (['e', 's'] as const).filter((e) => wanted.includes(e));
    const hasCorner = wanted.includes('se');
    const root = this.host.shadowRoot!;
    // Most dashboards only have the corner: then there is nothing to do.
    if (
      !edges.length &&
      hasCorner &&
      !root.querySelector('.handle[data-edge], .handle[hidden]')
    )
      return;
    const self = this.host as unknown as Internals;
    const items = new Map(self.view?.items.map((p) => [String(p.id), p]));
    for (const tile of root.querySelectorAll<HTMLElement>('.tile')) {
      const item = items.get(tile.dataset['id']!);
      tile
        .querySelector('.handle:not([data-edge])')
        ?.toggleAttribute('hidden', !hasCorner);
      for (const edge of ['e', 's'] as const) {
        let button = tile.querySelector(`.handle[data-edge='${edge}']`);
        if (!item || !edges.includes(edge) || !self.canResize(item)) {
          button?.remove();
          continue;
        }
        if (!button) tile.append((button = this.createHandle(item.id, edge)));
        this.setName(button, item);
      }
    }
  }

  /** The name follows the title and the language, like the corner handle. */
  private setName(button: Element, item: DashboardItem): void {
    const self = this.host as unknown as Internals;
    const name = self.text('dashHandle', { title: item.title ?? item.id });
    if (button.getAttribute('aria-label') !== name)
      button.setAttribute('aria-label', name);
  }

  private createHandle(id: string, edge: 'e' | 's'): HTMLElement {
    const self = this.host as unknown as Internals;
    const button = this.host.ownerDocument.createElement('button');
    button.type = 'button';
    button.className = `handle war-dash__handle--${edge}`;
    button.setAttribute('part', 'handle');
    button.dataset['edge'] = edge;
    button.tabIndex = -1;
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
