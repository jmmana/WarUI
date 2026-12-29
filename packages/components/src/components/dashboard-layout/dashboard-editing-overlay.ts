/** The cells panels snap to, drawn behind them in edit mode. One node per column. */
import type { ReactiveController } from 'lit';
import { itemPixelRect } from '@warlockcode/warui-core/dashboard/grid-geometry';
import { createShadowSheet } from './dashboard-editing-sheet.js';
import { STYLES } from './dashboard-editing-overlay-styles.js';
import type { DashboardOverlay } from './dashboard-editing-types.js';
import type { DashboardItem, Drag, View } from './dashboard-layout-types.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';

interface OverlayHost {
  view?: View;
  drag: Drag | null;
}

class GridOverlay implements ReactiveController {
  private readonly sheet;
  private layer: HTMLElement | undefined;

  constructor(
    private readonly host: WarDashboardLayout,
    private readonly overlay: DashboardOverlay,
  ) {
    this.sheet = createShadowSheet(host, STYLES);
    host.addController(this);
  }

  hostUpdated(): void {
    this.sheet.sync();
    const { view, drag } = this.host as unknown as OverlayHost;
    const grid = this.host.shadowRoot!.querySelector('.grid');
    const { show = true } = this.overlay;
    if (!show || !grid || !view || view.stacked || this.host.mode !== 'edit') {
      this.layer?.remove();
      return;
    }
    const layer = (this.layer ??= this.createLayer());
    if (layer.parentElement !== grid) grid.prepend(layer);
    layer.toggleAttribute('data-drag-only', !!this.overlay.showDuringDragOnly);
    layer.toggleAttribute('data-dragging', !!drag);
    // The preview while dragging: the cells reach the rows it opens.
    this.syncCells(layer, view, drag?.preview ?? view.items);
  }

  close(): void {
    this.host.removeController(this);
    this.layer?.remove();
    this.sheet.close();
  }

  private createLayer(): HTMLElement {
    const layer = this.host.ownerDocument.createElement('div');
    layer.className = 'war-cells';
    layer.setAttribute('part', 'overlay');
    layer.setAttribute('aria-hidden', 'true');
    layer.dataset['look'] = this.overlay.style ?? 'lines';
    return layer;
  }

  private syncCells(
    layer: HTMLElement,
    view: View,
    panels: DashboardItem[],
  ): void {
    const { geometry, columns } = view;
    const rows = Math.max(
      1,
      ...panels.map((panel) => panel.y + panel.h),
    );
    while (layer.children.length > columns) layer.lastElementChild!.remove();
    while (layer.children.length < columns)
      layer.append(this.host.ownerDocument.createElement('i'));
    layer.dataset['rows'] = String(rows);
    layer.style.setProperty('--_row', `${geometry.rowHeight}px`);
    layer.style.setProperty(
      '--_pitch',
      `${geometry.rowHeight + geometry.gapY}px`,
    );
    [...layer.children].forEach((node, x) => {
      const rect = itemPixelRect(geometry, { x, y: 0, w: 1, h: rows });
      const { style } = node as HTMLElement;
      const o = geometry.columnOffsets;
      const isMirrored = o[0]! > o[o.length - 1]!;
      style.setProperty(
        'inset-inline-start',
        `${isMirrored ? geometry.contentWidth - rect.left - rect.width : rect.left}px`,
      );
      style.setProperty('top', `${rect.top}px`);
      style.setProperty('width', `${rect.width}px`);
      style.setProperty('height', `${rect.height}px`);
    });
  }
}

/** Creates the grid overlay of a dashboard. */
export function createGridOverlay(
  host: WarDashboardLayout,
  overlay: DashboardOverlay,
): { close(): void } {
  return new GridOverlay(host, overlay);
}
