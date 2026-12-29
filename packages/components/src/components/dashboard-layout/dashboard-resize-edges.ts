import type { WarFeatureController } from '../../base/features.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';
import type { DashboardItem } from './dashboard-layout-types.js';

/** The members of the element this controller reads. */
interface Internals {
  view?: { items: DashboardItem[] };
  canResize(item: DashboardItem): boolean;
  onPointerDown(e: PointerEvent, item: DashboardItem, mode: 'resize'): void;
  text(key: string, values: Record<string, string>): string;
  /** With the language rules: a name that says which way the handle pulls. */
  getHandleName?(title: string, edge: string): string;
}

const EDGES = ['n', 'e', 's', 'w', 'ne', 'nw', 'sw'] as const;

/** Adds the handles `resizeHandles` asks for, and hides the `se` corner when it is not one. */
class EdgeController implements WarFeatureController {
  constructor(private readonly host: WarDashboardLayout) {}

  hostUpdated(): void {
    const self = this.host as unknown as Internals;
    const root = this.host.shadowRoot!;
    // Not tab stops and not read out: Shift and the arrows resize from the keyboard.
    for (const handle of root.querySelectorAll('.handle:not([aria-hidden])'))
      handle.setAttribute('aria-hidden', 'true');
    // Most dashboards only have the corner: then there is nothing to do.
    if (
      !this.host.resizeHandles &&
      !self.view?.items.some((p) => p.resizeHandles) &&
      !root.querySelector('.handle[data-edge], .handle[hidden]')
    )
      return;
    const items = new Map(self.view?.items.map((p) => [String(p.id), p]));
    for (const tile of root.querySelectorAll<HTMLElement>('.tile'))
      this.syncTile(tile, items.get(tile.dataset['id']!));
  }

  private syncTile(tile: HTMLElement, item: DashboardItem | undefined): void {
    const self = this.host as unknown as Internals;
    const wanted = item?.resizeHandles ?? this.host.resizeHandles ?? ['se'];
    tile
      .querySelector('.handle:not([data-edge])')
      ?.toggleAttribute('hidden', !wanted.includes('se'));
    for (const edge of EDGES) {
      let button = tile.querySelector(`.handle[data-edge='${edge}']`);
      if (!item || !wanted.includes(edge) || !self.canResize(item)) {
        button?.remove();
        continue;
      }
      if (!button) tile.append((button = this.createHandle(item.id, edge)));
      this.setName(button, item);
    }
  }

  /** The name follows the title and the language, like the corner handle. */
  private setName(button: Element, item: DashboardItem): void {
    const self = this.host as unknown as Internals;
    const title = item.title ?? item.id;
    const name =
      self.getHandleName?.(title, (button as HTMLElement).dataset['edge']!) ??
      self.text('dashHandle', { title });
    if (button.getAttribute('aria-label') !== name)
      button.setAttribute('aria-label', name);
  }

  private createHandle(id: string, edge: (typeof EDGES)[number]): HTMLElement {
    const self = this.host as unknown as Internals;
    const button = this.host.ownerDocument.createElement('button');
    button.type = 'button';
    button.className = `handle war-dash__handle--${edge}`;
    button.setAttribute('part', 'handle');
    button.dataset['edge'] = edge;
    button.tabIndex = -1;
    button.setAttribute('aria-hidden', 'true');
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
