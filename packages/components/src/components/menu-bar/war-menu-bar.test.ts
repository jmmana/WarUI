import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-menu-bar.js';
import type { WarMenuBar, WarMenuBarItem } from './war-menu-bar.js';

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

const tick = () => new Promise((done) => setTimeout(done, 10));
const menu = (): WarMenuBarItem[] => [
  {
    id: 'file',
    label: 'File',
    accessKey: 'f',
    children: [
      { id: 'new', label: 'New', shortcut: 'ctrl+m' },
      { id: 'wrap', label: 'Wrap', type: 'checkbox' },
    ],
  },
  { id: 'edit', label: 'Edit', children: [{ id: 'undo', label: 'Undo' }] },
  { id: 'help', label: 'Help', href: '/help' },
  { id: 'admin', label: 'Admin', roles: ['admin'] },
];

async function make(props: Partial<WarMenuBar> = {}) {
  const bar = document.createElement('war-menu-bar') as WarMenuBar;
  Object.assign(bar, { items: menu(), ...props });
  document.body.append(bar);
  await bar.updateComplete;
  await tick();
  const top = (id: string) =>
    bar.shadowRoot!.querySelector<HTMLElement>(`[data-top="${id}"]`);
  return { bar, top };
}

describe('war-menu-bar', () => {
  it('shows permitted items and marks the current page', async () => {
    const { bar, top } = await make({ currentHref: '/help/start' });
    expect(top('admin')).toBeNull();
    expect(top('help')!.getAttribute('aria-current')).toBe('page');
    bar.roles = ['admin'];
    await bar.updateComplete;
    expect(top('admin')).toBeTruthy();
  });

  it('opens one menu at a time and reports it', async () => {
    const { bar } = await make();
    await bar.openMenu('file');
    expect(bar.getState().open).toBe('file');
    await bar.openMenu('edit');
    await tick();
    expect(bar.getState().open).toBe('edit');
  });

  it('moves along the bar with arrows and letters', async () => {
    const { bar, top } = await make();
    const press = (id: string, key: string) =>
      top(id)!.dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true, composed: true }),
      );
    press('file', 'ArrowRight');
    expect(bar.getState().focused).toBe('edit');
    press('edit', 'h');
    expect(bar.getState().focused).toBe('help');
  });

  it('runs shortcuts, records new ones and lists commands', async () => {
    const { bar } = await make();
    const seen: string[] = [];
    bar.addEventListener('war-command', (e) =>
      seen.push((e as CustomEvent<{ id: string }>).detail.id),
    );
    document.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'm', ctrlKey: true }),
    );
    expect(seen).toEqual(['new']);
    const recorded = bar.recordShortcut('undo');
    document.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'u', altKey: true }),
    );
    expect(await recorded).toBe('alt+u');
    expect(bar.toCommands().map((c) => c.path)).toContain('Edit › Undo');
    expect(bar.getStats().new).toBe(1);
  });

  it('persists check states and round-trips JSON', async () => {
    const first = await make({ persistKey: 'p' });
    first.bar.execute('wrap');
    const second = await make({ persistKey: 'p' });
    expect(second.bar.items![0]!.children![1]!.checked).toBe(true);
    second.bar.reset();
    expect(second.bar.items![0]!.children![1]!.checked).toBe(false);
    expect(second.bar.fromJson(second.bar.toJson())).toBe(true);
    expect(second.bar.fromJson('{')).toBe(false);
  });

  it('puts extra items in a More menu', async () => {
    const spy = vi.fn();
    const { bar, top } = await make({ maxVisible: 1 });
    bar.addEventListener('war-menu-change', spy);
    expect(top('__more')).toBeTruthy();
    expect(bar.getState().overflow).toEqual(['edit', 'help']);
    expect(bar.describe()).toContain('File › New');
  });
});
