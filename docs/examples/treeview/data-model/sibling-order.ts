import { TreeData } from '@warlockcode/warui-core';
import { keyFromEvent, renderTree } from './render.js';

interface MenuRow {
  id: string;
  label: string;
  parentId: string | null;
  position: number;
}

/** TREE-A01-F09: a flat menu in random row order, ordered by `position`. */
export function mount(container: HTMLElement): void {
  let rows: MenuRow[] = [
    { id: 'm7', label: 'Billing', parentId: 'm2', position: 2 },
    { id: 'm3', label: 'Reports', parentId: null, position: 3 },
    { id: 'm5', label: 'Users', parentId: 'm2', position: 1 },
    { id: 'm1', label: 'Home', parentId: null, position: 1 },
    { id: 'm9', label: 'Sales', parentId: 'm3', position: 2 },
    { id: 'm2', label: 'Settings', parentId: null, position: 2 },
    { id: 'm8', label: 'Audit', parentId: 'm3', position: 1 },
    { id: 'm6', label: 'Roles', parentId: 'm2', position: 3 },
  ];
  let selected: string | undefined;
  const tree = new TreeData<MenuRow>({ dataShape: 'flat', nodes: rows });

  container.innerHTML = `
    <label>nodeOrder
      <select data-ctl="order">
        <option value="">none</option>
        <option value="position" selected>position</option>
        <option value="label">label</option>
      </select>
    </label>
    <label>Direction
      <select data-ctl="direction">
        <option value="asc">ascending</option>
        <option value="desc">descending</option>
      </select>
    </label>
    <label>Position of the selected node
      <input type="number" data-ctl="position">
    </label>
    <button type="button" data-ctl="apply">Apply</button>
    <div data-ctl="tree"></div>`;
  const ctl = <E extends HTMLElement>(name: string): E =>
    container.querySelector<E>(`[data-ctl="${name}"]`) as E;
  const order = ctl<HTMLSelectElement>('order');
  const direction = ctl<HTMLSelectElement>('direction');
  const position = ctl<HTMLInputElement>('position');

  const refresh = (): void => {
    tree.setOptions({
      nodes: rows,
      nodeOrder: order.value === '' ? undefined : order.value,
      nodeOrderDirection: direction.value as 'asc' | 'desc',
    });
    renderTree(ctl('tree'), tree.roots, (r) => r.label, selected);
  };

  ctl('tree').addEventListener('click', (event) => {
    selected = keyFromEvent(event);
    const row = rows.find((r) => r.id === selected);
    position.value = row ? String(row.position) : '';
    refresh();
  });
  ctl('apply').addEventListener('click', () => {
    if (!selected || position.value === '') return;
    rows = rows.map((r) =>
      r.id === selected ? { ...r, position: Number(position.value) } : r,
    );
    refresh();
  });
  order.addEventListener('change', refresh);
  direction.addEventListener('change', refresh);
  refresh();
}