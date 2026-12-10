import { afterEach, expect, it } from 'vitest';
import './war-combo-box.js';
import type { WarComboBox } from './war-combo-box.js';
import { nest } from './combo-tree.js';

afterEach(() => document.body.replaceChildren());

const world = [
  {
    name: 'Europe',
    children: [
      { name: 'Germany', children: [{ name: 'Berlin' }, { name: 'Munich' }] },
      { name: 'Portugal', children: [{ name: 'Lisbon' }] },
    ],
  },
  {
    name: 'Asia',
    children: [{ name: 'Japan', children: [{ name: 'Kyoto' }] }],
  },
];

async function make(setup: (b: WarComboBox) => void): Promise<WarComboBox> {
  const box = document.createElement('war-combo-box') as WarComboBox;
  box.textField = 'name';
  box.valueField = 'name';
  box.popupType = 'tree';
  setup(box);
  document.body.append(box);
  await box.updateComplete;
  box.show();
  await box.updateComplete;
  return box;
}

const items = (b: WarComboBox) =>
  [...b.shadowRoot!.querySelectorAll('[role=treeitem]')].map((e) =>
    e.textContent.replace(/[▾▸☑☐▣…]/g, '').trim(),
  );

async function key(b: WarComboBox, k: string): Promise<void> {
  b.shadowRoot!.querySelector('input')!.dispatchEvent(
    new KeyboardEvent('keydown', { key: k, bubbles: true, composed: true }),
  );
  await b.updateComplete;
}

it('nest builds children from parent ids', () => {
  const tree = nest(
    [
      { id: 1, parent: 0, name: 'a' },
      { id: 2, parent: 1, name: 'b' },
    ],
    'id',
    'parent',
    'children',
  ) as { children: unknown[] }[];
  expect(tree).toHaveLength(1);
  expect(tree[0]!.children).toHaveLength(1);
});

it('COMB-A04-F19 shows a collapsed hierarchy, expands by key and filters with ancestors', async () => {
  const box = await make((b) => {
    b.options = world;
  });
  expect(items(box)).toEqual(['Europe', 'Asia']);
  expect(box.shadowRoot!.querySelector('[role=tree]')).not.toBeNull();
  await key(box, 'ArrowDown');
  await key(box, 'ArrowRight');
  expect(items(box)).toEqual(['Europe', 'Germany', 'Portugal', 'Asia']);
  expect(box.expandedNodes).toEqual(['Europe']);
  await key(box, 'ArrowDown');
  await key(box, 'ArrowLeft');
  expect(
    box.shadowRoot!.querySelector('[part~=option-active]')!.textContent,
  ).toContain('Europe');
  const input = box.shadowRoot!.querySelector('input')!;
  input.value = 'kyo';
  input.dispatchEvent(new InputEvent('input'));
  await box.updateComplete;
  expect(items(box)).toEqual(['Asia', 'Japan', 'Kyoto']);
  const kyoto =
    box.shadowRoot!.querySelectorAll<HTMLElement>('[role=treeitem]')[2]!;
  expect(kyoto.getAttribute('aria-level')).toBe('3');
  kyoto.click();
  await box.updateComplete;
  expect(box.selectedValue).toBe('Kyoto');
  await box.updateComplete;
  await box.updateComplete;
  expect(box.inputValue).toBe('Asia / Japan / Kyoto');
});

it('COMB-A04-F19 selectableNodes=all lets a parent be chosen and expandOnFilter=false keeps it closed', async () => {
  const box = await make((b) => {
    b.options = world;
    b.selectableNodes = 'all';
    b.expandOnFilter = false;
  });
  const input = box.shadowRoot!.querySelector('input')!;
  input.value = 'berlin';
  input.dispatchEvent(new InputEvent('input'));
  await box.updateComplete;
  expect(items(box)).toEqual(['Europe']);
  box.shadowRoot!.querySelector<HTMLElement>('[role=treeitem]')!.click();
  await box.updateComplete;
  expect(box.selectedValue).toBe('Europe');
});

it('COMB-A04-F20 cascades checks down and shows mixed parents, reporting leaves', async () => {
  const box = await make((b) => {
    b.options = world;
    b.multiple = true;
    b.checkboxes = true;
    b.cascade = 'both';
    b.valueMode = 'leaves';
  });
  box.expandAll();
  await box.updateComplete;
  const row = (name: string) =>
    [...box.shadowRoot!.querySelectorAll<HTMLElement>('[role=treeitem]')].find(
      (e) =>
        (e.textContent.includes(name) &&
          !e.textContent.includes('Germany')) ||
        e.textContent.trim().endsWith(name),
    )!;
  row('Berlin').click();
  await box.updateComplete;
  const germany = [...box.shadowRoot!.querySelectorAll('[role=treeitem]')].find(
    (e) => e.textContent.includes('Germany'),
  )!;
  expect(germany.getAttribute('aria-checked')).toBe('mixed');
  germany.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  await box.updateComplete;
  expect(germany.getAttribute('aria-checked')).toBe('true');
  expect(box.treeValues).toEqual(['Berlin', 'Munich']);
  expect(box.selectedValues).toEqual(['Berlin', 'Munich']);
  box.valueMode = 'parents';
  await box.updateComplete;
  expect(box.treeValues).toEqual(['Germany']);
});

it('COMB-A07-F15 exposes tree ARIA and keyboard expand, collapse and parent moves', async () => {
  const box = await make((b) => {
    b.options = world;
  });
  const input = box.shadowRoot!.querySelector('input')!;
  expect(input.getAttribute('aria-haspopup')).toBe('tree');
  await key(box, 'ArrowDown');
  await key(box, 'ArrowRight');
  await key(box, 'ArrowRight');
  expect(items(box)[1]).toBe('Germany');
  expect(
    box.shadowRoot!.querySelector('[part~=option-active]')!.textContent,
  ).toContain('Germany');
  await key(box, 'ArrowLeft');
  expect(
    box.shadowRoot!.querySelector('[part~=option-active]')!.textContent,
  ).toContain('Europe');
  const first = box.shadowRoot!.querySelector('[role=treeitem]')!;
  expect(first.getAttribute('aria-expanded')).toBe('true');
  expect(first.getAttribute('aria-setsize')).toBe('2');
  expect(first.getAttribute('aria-posinset')).toBe('1');
  await key(box, '*');
  expect(items(box)).toContain('Asia');
});

it('COMB-A04-F19 loads lazy children on expand', async () => {
  const box = await make((b) => {
    b.options = [{ name: 'Remote', lazy: true }];
    b.loadChildren = () =>
      Promise.resolve([{ name: 'Leaf A' }, { name: 'Leaf B' }]);
  });
  box.expandNode('Remote');
  await new Promise((r) => setTimeout(r, 0));
  await box.updateComplete;
  expect(items(box)).toEqual(['Remote', 'Leaf A', 'Leaf B']);
});

it('COMB-A07-F14 grid popup: roles, cell navigation, mirrored in RTL, action cell', async () => {
  const box = document.createElement('war-combo-box') as WarComboBox;
  box.textField = 'name';
  box.popupType = 'grid';
  box.columns = [
    { field: 'name', header: 'Name' },
    { field: 'email', header: 'Email' },
    { field: 'act', header: 'Invite', action: true },
  ];
  box.options = [
    { name: 'Ana', email: 'ana@example.com' },
    { name: 'Ben', email: 'ben@example.com' },
  ];
  document.body.append(box);
  await box.updateComplete;
  box.show();
  await box.updateComplete;
  const input = box.shadowRoot!.querySelector('input')!;
  expect(input.getAttribute('aria-haspopup')).toBe('grid');
  expect(box.shadowRoot!.querySelectorAll('[role=row]').length).toBe(2);
  expect(box.shadowRoot!.querySelectorAll('[role=gridcell]').length).toBe(6);
  await key(box, 'ArrowDown');
  await key(box, 'ArrowRight');
  await key(box, 'ArrowRight');
  const cell = box.shadowRoot!.querySelector('[part~=cell-active]')!;
  expect(cell.textContent).toContain('Invite');
  expect(input.getAttribute('aria-activedescendant')).toBe(cell.id);
  const seen: unknown[] = [];
  box.addEventListener('war-cell-activate', (e) =>
    seen.push((e as CustomEvent).detail),
  );
  await key(box, 'Enter');
  expect(seen).toHaveLength(1);
  expect(box.selectedValue).toBeNull();
  const rtl = document.createElement('style');
  rtl.textContent = 'war-combo-box { direction: rtl; }';
  document.head.append(rtl);
  await key(box, 'ArrowRight');
  expect(
    box.shadowRoot!.querySelector('[part~=cell-active]')!.textContent,
  ).toContain('@');
  rtl.remove();
});
