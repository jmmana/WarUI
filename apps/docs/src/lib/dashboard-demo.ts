import {
  createDashboardGrid,
  type DashboardGridOptions,
  type DashboardItem,
} from '@warlockcode/warui-core';

export const demoWidth = 960;

export function demoItems(
  count: number,
  w: number,
  h: number,
  perRow: number,
): DashboardItem[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `item-${index + 1}`,
    x: (index % perRow) * w,
    y: Math.floor(index / perRow) * h,
    w,
    h,
  }));
}

/** Renders a resolved dashboard layout as an accessible region with a list of items. */
export function renderDashboard(
  target: HTMLElement,
  config: DashboardGridOptions & { guides?: boolean },
): void {
  const doc = target.ownerDocument;
  const { guides, ...options } = config;
  const grid = createDashboardGrid({ containerWidth: demoWidth, ...options });
  const layout = grid.getLayout();

  const status = doc.createElement('output');
  status.setAttribute('aria-label', 'Layout summary');
  status.textContent = `Column width ${Number(layout.columnWidth.toFixed(2))}px, container height ${layout.height}px`;

  const region = doc.createElement('div');
  region.setAttribute('role', 'region');
  region.setAttribute('aria-label', 'Dashboard grid');
  region.style.cssText = `position:relative;width:${layout.containerWidth}px;height:${layout.height}px`;

  if (guides) {
    for (let column = 0; column < layout.columns; column++) {
      const left = Math.round(column * (layout.columnWidth + layout.gapX));
      const right = Math.round(
        (column + 1) * layout.columnWidth + column * layout.gapX,
      );
      const guide = doc.createElement('div');
      guide.setAttribute('aria-hidden', 'true');
      guide.style.cssText = `position:absolute;top:0;bottom:0;left:${left}px;width:${right - left}px;background:rgba(239,68,68,0.12)`;
      region.append(guide);
    }
  }

  const list = doc.createElement('ul');
  list.setAttribute('role', 'list');
  list.style.cssText = 'list-style:none;margin:0;padding:0;position:relative';
  for (const placed of layout.items) {
    const entry = doc.createElement('li');
    entry.setAttribute('role', 'listitem');
    entry.textContent = placed.id;
    entry.style.cssText = `position:absolute;box-sizing:border-box;margin:0;left:${placed.left}px;top:${placed.top}px;width:${placed.width}px;height:${placed.height}px;display:grid;place-items:center;background:#dbeafe;border:1px solid #2563eb`;
    list.append(entry);
  }
  region.append(list);

  const scroller = doc.createElement('div');
  scroller.style.overflowX = 'auto';
  scroller.append(region);
  target.append(status, scroller);
}