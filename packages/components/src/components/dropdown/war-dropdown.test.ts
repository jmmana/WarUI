import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import './war-dropdown.js';
import type { WarDropdown } from './war-dropdown.js';
import { sharedListenerCount } from './dropdown-shared.js';
import { rankItem, shortcutLabel } from './dropdown-model.js';
import { loadDropdownKeys } from './dropdown-keys-loader.js';
import { loadPopoverSurface } from '../popover/popover-surface-loader.js';

// The open-panel code downloads on first use; the timings below assume it is there.
beforeAll(() => Promise.all([loadPopoverSurface(), loadDropdownKeys()]));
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

  it('acts as a menu bar: hover switch, arrow keys, disabled and one close', async () => {
    const a = await make({ menuBar: 'bar' });
    const b = await make({ menuBar: 'bar' });
    const c = await make({ menuBar: 'bar', disabled: true });
    const d = await make({ menuBar: 'bar' });
    await a.open();
    expect(a.drop.open).toBe(true);
    b.drop.dispatchEvent(new Event('pointerenter'));
    await tick();
    await tick();
    expect(a.drop.open).toBe(false);
    expect(b.drop.open).toBe(true);
    const key = (el: HTMLElement, k: string) =>
      el.dispatchEvent(
        new KeyboardEvent('keydown', { key: k, bubbles: true, composed: true }),
      );
    key(b.$('[part~="trigger"]'), 'ArrowRight');
    await tick();
    await tick();
    expect(b.drop.open).toBe(false);
    expect(d.drop.open).toBe(true);
    expect(c.drop.open).toBe(false);
    await d.drop.hide();
    expect([a, b, c, d].some((x) => x.drop.open)).toBe(false);
    b.drop.hoverSwitch = false;
    await a.open();
    b.drop.dispatchEvent(new Event('pointerenter'));
    await tick();
    expect(b.drop.open).toBe(false);
  });

  it('builds a brand theme with contrast checks and plain tokens', async () => {
    const { drop } = await make({
      brand: JSON.stringify({ color: `${'#'}1e3a8a`, radius: '12px' }),
    });
    expect(drop.style.getPropertyValue('--war-dropdown-radius')).toBe('12px');
    expect((await drop.getBrandReport())?.contrast.length).toBeGreaterThan(4);
    expect((await drop.getBrandReport())?.ok).toBe(true);
    expect(await drop.getBrandTokensCss()).toContain('--war-dropdown-highlight');
    drop.brand = `${'#'}ffff99`;
    await drop.updateComplete;
    expect((await drop.getBrandReport())?.contrast.some((row) => !row.pass)).toBe(true);
    drop.brand = 'nope';
    await drop.updateComplete;
    expect((await drop.getBrandReport())?.error).toBeTruthy();
    expect(drop.style.getPropertyValue('--war-dropdown-radius')).toBe('');
  });

  it('creates the panel on open and shares one document listener', async () => {
    const many = await Promise.all(
      Array.from({ length: 30 }, () => make({ registerShortcuts: true })),
    );
    expect(sharedListenerCount()).toBe(1);
    expect(many[0]!.drop.shadowRoot!.querySelectorAll('[data-id]').length).toBe(
      0,
    );
    await many[0]!.open();
    expect(many[0]!.drop.shadowRoot!.querySelectorAll('[data-id]').length).toBe(
      3,
    );
    document.body.replaceChildren();
    await tick();
    expect(sharedListenerCount()).toBe(0);
  });
});
