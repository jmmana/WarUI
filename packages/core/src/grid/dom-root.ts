import { isDevelopment } from '../listbox/dev.js';
import { GridConfigError, type GridApi } from './create-grid.js';
import type { RendererAdapter, RenderFrame } from './renderer.js';

/** Slots the consumer may populate. They sit outside the grid role. */
export const gridSlotNames = ['toolbar', 'empty', 'footer'] as const;
export type GridSlotName = (typeof gridSlotNames)[number];

const ownedAttribute = 'data-wargrid-owned';
const slotAttribute = 'data-wargrid-slot';

export interface GridDomOptions {
  /** The only element that receives a host attribute. Grid DOM lives inside it. */
  readonly container: HTMLElement;
  /** Prefix of every class the grid sets. Defaults to `war-grid`. */
  readonly classPrefix?: string;
  /** Accessible name of the grid root. */
  readonly label?: string;
  /** ID of an element that names the grid root. */
  readonly labelledBy?: string;
  readonly role?: 'grid' | 'treegrid';
  /** Warn when a foreign node is found in an owned region. Defaults to the development setting. */
  readonly development?: boolean;
  readonly onWarning?: (message: string) => void;
}

export interface GridDom {
  /** The element carrying role grid or treegrid. */
  getRootElement(): HTMLElement;
  /** The consumer-owned slot container. Its identity never changes. */
  getSlot(name: GridSlotName): HTMLElement;
  /** Places a node in a slot, or clears it with null. Setting the same node keeps its identity. */
  setSlot(name: GridSlotName, node: Node | null): void;
  dispose(): void;
}

/** CSS scoped entirely by the class prefix. Nothing is injected automatically. */
export function scopedGridCss(classPrefix = 'war-grid'): string {
  const p = classPrefix;
  return `.${p}-root{display:block}.${p}-header,.${p}-row{display:flex}.${p}-cell{flex:1;padding:2px 6px}.${p}-header{font-weight:600}.${p}-slot{display:block}`;
}

/** Mounts a DOM renderer. The grid writes only to its root, its slot containers and the container attribute. */
export async function mountGridDom<TRow extends object>(
  api: GridApi<TRow>,
  options: GridDomOptions,
): Promise<GridDom> {
  const container = options.container;
  if (!container || typeof container.append !== 'function')
    throw new GridConfigError('container', 'expected an element');
  const prefix = options.classPrefix ?? 'war-grid';
  if (!/^[a-z][a-z0-9-]*$/.test(prefix))
    throw new GridConfigError(
      'classPrefix',
      'expected lowercase letters, digits and hyphens',
    );
  if (!options.label && !options.labelledBy)
    throw new GridConfigError(
      'label',
      'expected label or labelledBy for the accessible name',
    );
  const doc = container.ownerDocument;
  const development = options.development ?? isDevelopment();
  const warn =
    options.onWarning ?? ((message: string) => console.warn(message));

  const root = doc.createElement('div');
  root.className = `${prefix}-root`;
  root.setAttribute('role', options.role ?? 'grid');
  if (options.label) root.setAttribute('aria-label', options.label);
  else if (options.labelledBy)
    root.setAttribute('aria-labelledby', options.labelledBy);
  root.setAttribute(ownedAttribute, 'root');

  const slots = {} as Record<GridSlotName, HTMLElement>;
  for (const name of gridSlotNames) {
    const slot = doc.createElement('div');
    slot.className = `${prefix}-slot ${prefix}-slot-${name}`;
    slot.setAttribute(slotAttribute, name);
    slots[name] = slot;
  }
  slots.empty.setAttribute('hidden', '');
  container.setAttribute(ownedAttribute, 'host');
  container.append(slots.toolbar, root, slots.empty, slots.footer);

  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    root.remove();
    for (const name of gridSlotNames) slots[name].remove();
    container.removeAttribute(ownedAttribute);
  };

  const element = (
    tag: string,
    className: string,
    role: string,
    owned: string,
  ) => {
    const node = doc.createElement(tag);
    node.className = className;
    node.setAttribute('role', role);
    node.setAttribute(ownedAttribute, owned);
    return node;
  };

  const adapter: RendererAdapter = {
    role: options.role ?? 'grid',
    render(frame: RenderFrame) {
      if (root.parentNode !== container)
        container.insertBefore(
          root,
          slots.empty.parentNode === container ? slots.empty : null,
        );
      let foreign = 0;
      for (const child of Array.from(root.children))
        if (child.getAttribute(ownedAttribute) === null) foreign++;
      if (foreign && development)
        warn('WarGrid removed a foreign node from its owned region.');
      const header = element(
        'div',
        `${prefix}-header ${prefix}-row`,
        'row',
        'header',
      );
      for (const column of frame.columns) {
        const cell = element(
          'div',
          `${prefix}-cell`,
          'columnheader',
          'header-cell',
        );
        cell.textContent = column.id;
        header.append(cell);
      }
      const rows: HTMLElement[] = [header];
      for (const data of frame.rows) {
        const row = element('div', `${prefix}-row`, 'row', 'row');
        row.setAttribute('aria-selected', String(data.selected));
        for (const value of data.cells) {
          const cell = element('div', `${prefix}-cell`, 'gridcell', 'cell');
          cell.textContent = value === null ? '' : String(value);
          row.append(cell);
        }
        rows.push(row);
      }
      root.replaceChildren(...rows);
      slots.empty.toggleAttribute('hidden', frame.rows.length > 0);
    },
    detach: cleanup,
  };
  await api.attachRenderer(adapter);

  return {
    getRootElement: () => root,
    getSlot: (name) => slots[name],
    setSlot(name, node) {
      const slot = slots[name];
      if (node === null) slot.replaceChildren();
      else if (slot.childNodes.length !== 1 || slot.firstChild !== node)
        slot.replaceChildren(node);
    },
    dispose() {
      if (cleaned) return;
      if (!api.isDisposed()) api.detachRenderer(adapter);
      cleanup();
    },
  };
}
