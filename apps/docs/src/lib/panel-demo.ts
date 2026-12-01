import {
  panelIdSelector,
  reflowLayout,
  type NormalizedPanel,
} from '@warlockcode/warui-core';

export interface PanelViewSettings {
  /** Column count the panel geometry was authored for. */
  designColumns: number;
  /** Column count to display; geometry is scaled when it differs. */
  columns: number;
  rowHeight: number;
  showGrid: boolean;
  label: string;
}

export interface PanelView {
  element: HTMLElement;
  update(panels: readonly NormalizedPanel[], settings: PanelViewSettings): void;
  panelElement(id: string): HTMLElement | null;
  highlight(id: string | null): void;
  focusPanel(id: string): void;
  /** Drops the DOM of a panel so the next update mounts it afresh. */
  discard(id: string): void;
}

interface Host {
  el: HTMLElement;
  heading: HTMLElement;
  input: HTMLInputElement;
}

let viewCount = 0;

/**
 * Demo renderer for panel definitions. Panel DOM is keyed by id, so a kept id
 * keeps its element and the text typed into its Note field.
 */
export function createPanelView(doc: Document): PanelView {
  viewCount += 1;
  const viewId = viewCount;
  let seq = 0;
  let lastCount = -1;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const hosts = new Map<string, Host>();

  const wrapper = doc.createElement('div');
  const status = doc.createElement('p');
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  const region = doc.createElement('div');
  region.setAttribute('role', 'region');
  region.style.cssText = 'position:relative;max-width:48rem';
  const grid = doc.createElement('div');
  grid.style.cssText = 'display:grid;gap:4px';
  const overlay = doc.createElement('div');
  overlay.setAttribute('aria-hidden', 'true');
  overlay.style.cssText =
    'position:absolute;inset:0;gap:4px;pointer-events:none';
  region.append(grid, overlay);
  wrapper.append(status, region);

  function createHost(id: string): Host {
    seq += 1;
    const el = doc.createElement('div');
    el.setAttribute('role', 'group');
    el.setAttribute('data-panel-id', id);
    el.style.cssText =
      'border:1px solid #666;background:#fff;color:#000;overflow:hidden;min-width:0;padding:.25rem';
    const heading = doc.createElement('h3');
    heading.id = `warui-panel-${viewId}-${seq}`;
    heading.tabIndex = -1;
    heading.style.cssText = 'margin:0 0 .25rem;font-size:.9rem';
    el.setAttribute('aria-labelledby', heading.id);
    const input = doc.createElement('input');
    input.type = 'text';
    input.placeholder = 'Note (kept across updates)';
    input.style.cssText = 'max-width:100%;box-sizing:border-box';
    el.append(heading, input);
    return { el, heading, input };
  }

  function announce(count: number): void {
    if (count === lastCount) return;
    lastCount = count;
    clearTimeout(timer);
    timer = setTimeout(() => {
      status.textContent = `${count} panel${count === 1 ? '' : 's'}`;
    }, 150);
  }

  return {
    element: wrapper,
    update(panels, settings) {
      region.setAttribute('aria-label', settings.label);
      const layout =
        settings.columns === settings.designColumns
          ? panels
          : reflowLayout(panels, {
              from: settings.designColumns,
              to: settings.columns,
              strategy: 'scale',
            });
      const placed = new Map(layout.map((p) => [p.id, p]));
      const ids = new Set(panels.map((p) => p.id));
      for (const [id, host] of [...hosts]) {
        if (ids.has(id)) continue;
        host.el.remove();
        hosts.delete(id);
      }

      const template = `repeat(${settings.columns}, minmax(0, 1fr))`;
      grid.style.gridTemplateColumns = template;
      grid.style.gridAutoRows = `${settings.rowHeight}px`;

      const children: HTMLElement[] = [];
      for (const panel of panels) {
        const box = placed.get(panel.id);
        if (!box) continue;
        let host = hosts.get(panel.id);
        if (!host) {
          host = createHost(panel.id);
          hosts.set(panel.id, host);
        }
        host.heading.textContent = panel.title;
        host.input.setAttribute('aria-label', `Note for ${panel.title}`);
        host.el.style.gridColumn = `${box.x + 1} / span ${box.w}`;
        host.el.style.gridRow = `${box.y + 1} / span ${box.h}`;
        children.push(host.el);
      }
      if (children.length === 0) {
        const empty = doc.createElement('p');
        empty.setAttribute('data-slot', 'empty');
        empty.textContent = 'No panels to show.';
        children.push(empty);
      }
      grid.replaceChildren(...children);

      const rows = layout.reduce((max, p) => Math.max(max, p.y + p.h), 0);
      overlay.style.display = settings.showGrid ? 'grid' : 'none';
      overlay.style.gridTemplateColumns = template;
      overlay.style.gridAutoRows = `${settings.rowHeight}px`;
      const cells: HTMLElement[] = [];
      for (let i = 0; i < rows * settings.columns; i++) {
        const cell = doc.createElement('div');
        cell.style.cssText = 'border:1px dashed rgba(200,0,60,.5)';
        cells.push(cell);
      }
      overlay.replaceChildren(...cells);

      announce(panels.length);
    },
    panelElement: (id) =>
      region.querySelector<HTMLElement>(panelIdSelector(id)),
    highlight(id) {
      for (const host of hosts.values()) host.el.style.outline = '';
      const el = id === null ? null : this.panelElement(id);
      if (el) el.style.outline = '3px solid #d02';
    },
    focusPanel(id) {
      hosts.get(id)?.heading.focus();
    },
    discard(id) {
      hosts.get(id)?.el.remove();
      hosts.delete(id);
    },
  };
}