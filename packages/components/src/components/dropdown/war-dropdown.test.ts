import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-dropdown.js';
import type { WarDropdown } from './war-dropdown.js';
import { rankItem, shortcutLabel } from './dropdown-model.js';

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

const tick = () => new Promise((done) => setTimeout(done, 5));
const fruit = [
  { id: 'a', label: 'Apple' },
  { id: 'b', label: 'Banana' },
  { id: 'c', label: 'Cherry', disabled: true },
];

async function make(props: Partial<WarDropdown> = {}) {
  const drop = document.createElement('war-dropdown') as WarDropdown;
  Object.assign(drop, { transition: 'none', items: fruit }, props);
  document.body.append(drop);
  await drop.updateComplete;
  await tick();
  const $ = (selector: string) =>
    drop.shadowRoot!.querySelector<HTMLElement>(selector)!;
  const item = (id: string) => $(`[data-id="${id}"]`);
  const press = async (key: string) => {
    drop
      .shadowRoot!.querySelector('[part="body"] div')!
      .dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    await tick();
  };
  const open = async () => {
    await drop.show();
    await tick();
  };
  return { drop, $, item, press, open };
}

describe('war-dropdown', () => {
  it('opens from its own button and selects an item', async () => {
    const { drop, $, item } = await make({ selectable: true });
    const seen: string[] = [];
    drop.addEventListener('war-select', (e) =>
      seen.push((e as CustomEvent<{ id: string }>).detail.id),
    );
    $('[part~="trigger"]').click();
    await tick();
    expect(drop.open).toBe(true);
    item('b').click();
    await tick();
    expect([drop.value, drop.open, seen]).toEqual(['b', false, ['b']]);
    expect($('[part~="trigger"]').textContent).toContain('Banana');
    drop.reset();
    expect(drop.value).toBe('');
  });

  it('moves with the keyboard and skips disabled items', async () => {
    const { drop, press, open } = await make();
    await open();
    await press('ArrowDown');
    expect(drop.getState().active).toBe('b');
    await press('ArrowDown');
    expect(drop.getState().active).toBe('a');
    await press('End');
    expect(drop.getState().active).toBe('b');
  });

  it('limits multiple selection and allows a guard', async () => {
    const { drop, item, open } = await make({
      multiple: true,
      maxSelected: 1,
    });
    await open();
    item('a').click();
    await tick();
    item('b').click();
    await tick();
    expect(drop.values).toEqual(['a']);
    expect(drop.open).toBe(true);
    drop.beforeChange = () => false;
    item('a').click();
    await tick();
    expect(drop.values).toEqual(['a']);
  });

  it('opens submenus and goes back one level', async () => {
    const { drop, item, press, open } = await make({
      items: [{ id: 'm', label: 'More', children: fruit }],
    });
    await open();
    await press('ArrowRight');
    expect(item('a')).toBeTruthy();
    await press('ArrowLeft');
    expect(item('a')).toBeNull();
    expect(drop.getState().active).toBe('m');
  });

  it('filters, creates and loads items', async () => {
    const { drop, $, open } = await make({
      searchable: true,
      allowCreate: true,
    });
    await open();
    const input = $('[part="search"]') as HTMLInputElement;
    input.value = 'kiwi';
    input.dispatchEvent(new Event('input'));
    await tick();
    const create = vi.fn();
    drop.addEventListener('war-create', create);
    $('[part~="create"]').click();
    expect(create).toHaveBeenCalled();

    const loader = vi.fn(() => Promise.resolve([{ id: 'x', label: 'X' }]));
    const lazy = await make({ items: undefined, loadItems: loader });
    await lazy.open();
    await tick();
    expect(lazy.item('x')).toBeTruthy();
  });

  it('persists the selection and runs shortcuts', async () => {
    const run = await make({ selectable: true, storageKey: 'k' });
    await run.drop.activateItem('a');
    const next = await make({ selectable: true, storageKey: 'k' });
    expect(next.drop.value).toBe('a');
    const keys = await make({
      registerShortcuts: true,
      items: [{ id: 's', label: 'Save', shortcut: 'ctrl+s' }],
    });
    const spy = vi.fn();
    keys.drop.addEventListener('war-select', spy);
    document.dispatchEvent(
      new KeyboardEvent('keydown', { key: 's', ctrlKey: true }),
    );
    await tick();
    expect(spy).toHaveBeenCalled();
  });

  it('ranks and labels shortcuts', () => {
    expect(rankItem({ id: '1', label: 'Éclair' }, 'ec', 'en', true)).toBe(0);
    expect(rankItem({ id: '1', label: 'Tea' }, 'zz', 'en', true)).toBe(-1);
    expect(shortcutLabel('mod+k', false)).toBe('Ctrl+K');
    expect(shortcutLabel('mod+k', true)).toBe('⌘ K');
  });
});
