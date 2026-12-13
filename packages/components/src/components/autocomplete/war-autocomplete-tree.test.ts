import { afterEach, describe, expect, it } from 'vitest';
import {
  autoCompleteFlattenTree,
  autoCompleteNodeSelectable,
  autoCompleteVisibleTreeRows,
} from './autocomplete-tree.js';
import { WarAutocomplete } from './war-autocomplete.js';

type N = { id: string; name: string; children?: N[]; lazy?: boolean };
const data = (): N[] => [
  {
    id: 'co',
    name: 'Colombia',
    children: [
      { id: 'bog', name: 'Bogota' },
      { id: 'med', name: 'Medellin' },
    ],
  },
  { id: 'mx', name: 'Mexico', children: [{ id: 'cdmx', name: 'Mexico City' }] },
];
async function create(
  setup: (el: WarAutocomplete) => void,
): Promise<WarAutocomplete> {
  const el = new WarAutocomplete();
  el.textField = 'name';
  el.valueField = 'id';
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  el.show();
  await el.updateComplete;
  return el;
}
const rows = (el: WarAutocomplete) =>
  [...el.shadowRoot!.querySelectorAll('[role=option]')].map((r) =>
    r.textContent.replace(/[\s ▸▾]+/g, ' ').trim(),
  );
afterEach(() => document.body.replaceChildren());

describe('A06 tree', () => {
  it('flatten, visible and selectable helpers', () => {
    const flat = autoCompleteFlattenTree(data(), {
      childrenField: 'children',
      keyField: 'id',
      labelField: 'name',
    });
    expect(flat.map((r) => r.key)).toEqual(['co', 'bog', 'med', 'mx', 'cdmx']);
    expect(
      autoCompleteVisibleTreeRows(flat, new Set(), undefined).map((r) => r.key),
    ).toEqual(['co', 'mx']);
    expect(
      autoCompleteVisibleTreeRows(flat, new Set(), new Set(['bog'])).map(
        (r) => r.key,
      ),
    ).toEqual(['co', 'bog']);
    expect(autoCompleteNodeSelectable(flat[0]!, 'leaves')).toBe(false);
    expect(autoCompleteNodeSelectable(flat[1]!, 'leaves')).toBe(true);
  });
  it('F20 renders collapsed and expands on toggle', async () => {
    const el = await create((e) => {
      e.treeData = data();
    });
    expect(rows(el)).toEqual(['Colombia', 'Mexico']);
    let fired = '';
    el.addEventListener('war-node-expand', (e) => {
      fired = (e as CustomEvent<{ key: string }>).detail.key;
    });
    el.toggleNode('co');
    await el.updateComplete;
    expect(fired).toBe('co');
    expect(rows(el)).toEqual(['Colombia', 'Bogota', 'Medellin', 'Mexico']);
  });
  it('F21 keeps ancestors of matches; F22 flat shows the path', async () => {
    const el = await create((e) => {
      e.treeData = data();
    });
    el.setInput('bog');
    await el.updateComplete;
    expect(rows(el)).toEqual(['Colombia', 'Bogota']);
    el.treeFilterMode = 'flat';
    el.showNodePath = true;
    await el.updateComplete;
    expect(rows(el)).toEqual(['BogotaColombia']);
  });
  it('F23 leaves only: choosing a branch expands it', async () => {
    const el = await create((e) => {
      e.treeData = data();
      e.selectableNodes = 'leaves';
    });
    el.shadowRoot!.querySelector<HTMLElement>('[role=option]')!.click();
    await el.updateComplete;
    expect(el.expandedKeys).toEqual(['co']);
  });
  it('F24 lazy children load on first expand', async () => {
    const el = await create((e) => {
      e.hasChildrenField = 'lazy';
      e.treeData = [{ id: 'r', name: 'Root', lazy: true }];
      e.loadChildren = () => Promise.resolve([{ id: 'k', name: 'Kid' }]);
    });
    el.toggleNode('r');
    await new Promise((r) => setTimeout(r, 0));
    await el.updateComplete;
    expect(rows(el)).toEqual(['Root', 'Kid']);
  });
});

describe('A06 group select all', () => {
  it('F25 header checkbox selects and clears a group', async () => {
    const el = await create((e) => {
      e.options = [
        { name: 'A', g: 'x' },
        { name: 'B', g: 'x' },
        { name: 'C', g: 'y' },
      ];
      e.groupBy = 'g';
      e.multiple = true;
      e.groupSelectAll = true;
      e.valueField = 'name';
    });
    const box = () =>
      el.shadowRoot!.querySelector<HTMLElement>('[part~=group-select]')!;
    expect(box().getAttribute('aria-checked')).toBe('false');
    let n = 0;
    el.addEventListener('war-group-selection-change', () => n++);
    box().click();
    await el.updateComplete;
    expect(el.selection).toEqual(['A', 'B']);
    expect(box().getAttribute('aria-checked')).toBe('true');
    el.deselectGroup('x');
    await el.updateComplete;
    expect(el.selection).toEqual([]);
    expect(n).toBe(2);
  });
});
