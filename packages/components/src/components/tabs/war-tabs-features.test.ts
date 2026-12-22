import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-tabs.js';
import type { WarTabs } from './war-tabs.js';
import {
  warTabsReferenceStates,
  warTabsTestUtils as utils,
} from './testing.js';
import type { WarTabsItem } from './types.js';
// Spanish is an explicit import: the tabs texts in `es`.
import './locales/es.js';

const items = (): WarTabsItem[] => [
  { value: 'a', label: 'Alpha', content: 'A' },
  { value: 'b', label: 'Beta', content: 'B' },
  { value: 'c', label: 'Gamma', content: 'C' },
];

async function mount(setup: Partial<WarTabs> = {}, markup = '') {
  document.body.innerHTML = `<war-tabs>${markup}</war-tabs>`;
  const tabs = document.querySelector('war-tabs')!;
  Object.assign(tabs, markup ? setup : { items: items(), ...setup });
  await tabs.updateComplete;
  return tabs;
}
const root = (tabs: WarTabs) => tabs.shadowRoot!;
const text = (tabs: WarTabs) => root(tabs).textContent ?? '';
const values = (tabs: WarTabs) => tabs.getState().tabs.map((t) => t.value);

afterEach(() => {
  document.body.innerHTML = '';
  localStorage.clear();
  history.replaceState(null, '', '/');
});

describe('WarTabs selection', () => {
  it('starts on the default tab, resets and steps back', async () => {
    const tabs = await mount({ defaultValue: 'b' });
    expect(tabs.getState().value).toBe('b');
    tabs.select('c');
    expect(tabs.history).toEqual(['b']);
    tabs.back();
    expect(tabs.value).toBe('b');
    tabs.next();
    tabs.reset();
    expect(tabs.value).toBe('b');
  });

  it('guards changes with an event and an async check', async () => {
    const tabs = await mount({
      beforeLeave: () => Promise.resolve('Save first'),
    });
    tabs.select('b');
    await Promise.resolve();
    await tabs.updateComplete;
    expect(tabs.getState().value).toBe('a');
    expect(text(tabs)).toContain('Save first');
    tabs.beforeLeave = undefined;
    tabs.addEventListener('war-beforechange', (e) => e.preventDefault());
    tabs.select('b');
    expect(tabs.getState().value).toBe('a');
  });

  it('syncs the address and remembers the last tab', async () => {
    const tabs = await mount({ syncUrl: 'query', persistKey: 'k' });
    tabs.select('c');
    expect(location.search).toBe('?tab=c');
    history.replaceState(null, '', '/?tab=b');
    dispatchEvent(new PopStateEvent('popstate'));
    expect(tabs.value).toBe('b');
    history.replaceState(null, '', '/');
    const again = await mount({ persistKey: 'k' });
    expect(again.getState().value).toBe('b');
  });

  it('opens a deep linked target', async () => {
    const tabs = await mount(
      {},
      '<div slot="a">A</div><div slot="b"><p id="deep">Deep</p></div>',
    );
    expect(tabs.openTarget('deep')).toBe(true);
    expect(tabs.value).toBe('b');
    expect(tabs.openTarget('missing')).toBe(false);
  });

  it('accepts object values, reports duplicates and locks by permission', async () => {
    const seen: string[] = [];
    document.body.innerHTML = '';
    const tabs = document.createElement('war-tabs');
    tabs.addEventListener('war-error', (e) =>
      seen.push(
        (e as unknown as CustomEvent<{ source: string }>).detail.source,
      ),
    );
    tabs.items = [
      { value: { id: 7 }, label: 'Seven' },
      { value: 7, label: 'Again' },
      { value: 'p', label: 'Paid', permission: 'billing' },
    ];
    document.body.append(tabs);
    await tabs.updateComplete;
    await Promise.resolve();
    expect(values(tabs)).toEqual(['7', 'p']);
    expect(seen).toContain('duplicate');
    expect(tabs.getState().tabs[1]!.disabled).toBe(true);
    tabs.permissionMode = 'hide';
    expect(tabs.getState().tabs[1]!.hidden).toBe(true);
  });
});

describe('WarTabs editing', () => {
  it('closes, restores, moves, renames and undoes', async () => {
    const tabs = await mount({ closable: true, undoable: true });
    expect(await tabs.close('a')).toBe(true);
    expect(values(tabs)).toEqual(['b', 'c']);
    expect(tabs.value).toBe('b');
    expect(tabs.recentlyClosed).toEqual(['a']);
    tabs.undo();
    expect(values(tabs)).toEqual(['a', 'b', 'c']);
    tabs.redo();
    expect(values(tabs)).toEqual(['b', 'c']);
    tabs.move('c', 0);
    expect(values(tabs)).toEqual(['c', 'b']);
    tabs.rename('c', 'Third');
    expect(tabs.getState().tabs[0]!.label).toBe('Third');
    tabs.undo();
    tabs.undo();
    expect(values(tabs)).toEqual(['b', 'c']);
  });

  it('asks before closing a modified tab and keeps pinned tabs', async () => {
    const confirmClose = vi.fn(() => false);
    const tabs = await mount({ confirmClose, dirty: ['a'] });
    expect(await tabs.close('a')).toBe(false);
    expect(confirmClose).toHaveBeenCalled();
    tabs.pin('c');
    expect(values(tabs)[0]).toBe('c');
    expect(await tabs.close('c')).toBe(false);
  });

  it('adds up to a maximum, duplicates and detaches', async () => {
    const hook = vi.fn();
    const tabs = await mount({ addable: true, maxTabs: 4, detachHook: hook });
    expect(tabs.addTab()).toBe(true);
    expect(tabs.addTab()).toBe(false);
    tabs.duplicate('a');
    expect(values(tabs)).toContain('a-copy');
    tabs.detach('a');
    expect(hook).toHaveBeenCalledWith('a', []);
    tabs.attach('a');
  });

  it('operates from the keyboard and the actions menu', async () => {
    const tabs = await mount({
      closable: true,
      reorderable: true,
      renamable: true,
      contextMenu: true,
      shortcuts: true,
    });
    const first = root(tabs).querySelector<HTMLElement>('.tab')!;
    first.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowRight',
        altKey: true,
        shiftKey: true,
        bubbles: true,
      }),
    );
    expect(values(tabs)).toEqual(['b', 'a', 'c']);
    tabs.dispatchEvent(
      new KeyboardEvent('keydown', { code: 'Digit3', altKey: true }),
    );
    expect(tabs.value).toBe('c');
    await utils.press(tabs, 'F2');
    const input = root(tabs).querySelector('input')!;
    input.value = 'New name';
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(tabs.getState().tabs[2]!.label).toBe('New name');
    await utils.press(tabs, 'Delete');
    expect(values(tabs)).toEqual(['b', 'a']);
    root(tabs)
      .querySelector<HTMLElement>('[aria-label="Tab actions"]')!
      .click();
    await tabs.updateComplete;
    expect(root(tabs).querySelectorAll('[role=menuitem]').length).toBe(8);
    expect(tabs.keys.map((k) => k.action)).toContain('rename');
  });

  it('promotes the current tab out of the overflow menu', async () => {
    const tabs = await mount({ overflow: 'menu', maxVisible: 2, value: 'c' });
    const shown = [...root(tabs).querySelectorAll<HTMLElement>('.tab')];
    expect(shown.map((t) => t.dataset.value)).toEqual(['a', 'c']);
    root(tabs).querySelector<HTMLElement>('.more')!.click();
    await tabs.updateComplete;
    expect(root(tabs).querySelector('[role=menu]')!.textContent).toContain(
      'Beta',
    );
  });
});

describe('WarTabs forms and steps', () => {
  const form =
    '<div slot="a"><input name="n" required></div><div slot="b"><input name="m" value="x"></div>';

  it('collects values and finds the first error', async () => {
    const tabs = await mount({ value: 'b' }, form);
    const result = tabs.submit();
    expect(result.values).toEqual({ n: '', m: 'x' });
    expect(result.problems).toEqual([{ value: 'a', count: 1 }]);
    expect(tabs.value).toBe('a');
  });

  it('keeps linear steps in order and saves dirty tabs', async () => {
    const tabs = await mount({ mode: 'steps', linear: true, dirty: ['b'] });
    tabs.select('c');
    expect(tabs.getState().value).toBe('a');
    tabs.next();
    expect(tabs.value).toBe('b');
    const save = vi.fn();
    tabs.addEventListener('war-save-all', save);
    tabs.saveAll();
    expect(save).toHaveBeenCalled();
    expect(tabs.dirty).toEqual([]);
  });
});

describe('WarTabs content and text', () => {
  it('shows badges, states, empty and retry', async () => {
    const tabs = await mount({
      emptyState: true,
      items: [
        { value: 'a', label: 'Alpha', badge: 500, error: 'Boom' },
        { value: 'b', label: 'Beta' },
      ],
    });
    expect(text(tabs)).toContain('99+');
    const retry = vi.fn();
    tabs.addEventListener('war-retry', retry);
    root(tabs).querySelector<HTMLElement>('[role=alert] button')!.click();
    expect(retry).toHaveBeenCalled();
    await utils.click(tabs, 'b');
    expect(text(tabs)).toContain('Nothing here yet.');
  });

  it('formats and translates by locale', async () => {
    const tabs = await mount({
      locale: 'de',
      unitSystem: 'imperial',
      items: [{ value: 'a', label: 'A', amount: 10, unit: 'kilometer' }],
    });
    expect(text(tabs)).toContain('10 km');
    expect(text(tabs)).toContain('6,2');
    tabs.locale = 'es';
    tabs.textAlternative = 'visible';
    await vi.waitFor(() => expect(tabs.describe()).toContain('Seleccionada'));
    tabs.pseudoLocale = true;
    expect(tabs.describe()).toContain('~');
    tabs.setMessages({ tabsUnchanged: 'Nada' });
    expect(tabs.describeChanges()).toContain('Nád');
  });

  it('clones templates, unloads them and links panels', async () => {
    const tabs = await mount(
      { lazy: true, keepAlive: false },
      '<div slot="a"><template><input></template></div><div slot="b">B</div>',
    );
    const panel = tabs.querySelector('[slot=a]')!;
    expect(panel.querySelector('input')).not.toBeNull();
    tabs.select('b');
    await vi.waitFor(() => expect(panel.querySelector('input')).toBeNull());
    tabs.items = [
      { value: 'a', label: 'A' },
      { value: 'b', label: 'B', link: ['filter'] },
    ];
    panel.dispatchEvent(
      new CustomEvent('war-panel-state', {
        bubbles: true,
        detail: { key: 'filter', value: 'open' },
      }),
    );
    expect(
      tabs.querySelector('[slot=b]')!.getAttribute('data-link-filter'),
    ).toBe('open');
  });

  it('builds a print view and adapts data', async () => {
    const tabs = await mount({
      items: [],
      adapter: {
        toModel: (rows) =>
          (rows as string[]).map((r) => ({ value: r, label: r })),
        fromModel: (list) => list.map((i) => i.label),
      },
      data: ['x', 'y'],
    });
    expect(values(tabs)).toEqual(['x', 'y']);
    expect(tabs.fromModel()).toEqual(['x', 'y']);
    expect((await tabs.printView()).querySelectorAll('h2').length).toBe(2);
  });

  it('applies brand, groups, layout tokens and reference states', async () => {
    const tabs = await mount({
      brand: { color: `#${'1'.repeat(6)}` },
      minTabWidth: '6rem',
      groups: [{ id: 'g', label: 'Group', color: 1 }],
      items: items().map((i) => ({ ...i, group: 'g' })),
    });
    expect(tabs.style.getPropertyValue('--war-color-primary')).not.toBe('');
    expect(tabs.style.getPropertyValue('--war-tabs-min-width')).toBe('6rem');
    root(tabs).querySelector<HTMLElement>('.group')!.click();
    await tabs.updateComplete;
    expect(root(tabs).querySelectorAll('.tab').length).toBe(1);
    for (const state of Object.values(warTabsReferenceStates)) {
      const view = await mount(state);
      expect(view.diagnostics().tabs).toBe(state.items.length);
    }
  });

  it('windows large sets, falls back to accordion and survives bad templates', async () => {
    const many = Array.from({ length: 500 }, (_, i) => ({
      value: i,
      label: `T${i}`,
    }));
    const tabs = await mount({ items: many, maxRendered: 20, value: '250' });
    expect(root(tabs).querySelectorAll('.tab').length).toBe(20);
    expect(text(tabs)).toContain('480 more tabs');
    tabs.tabTemplate = () => {
      throw new Error('bad');
    };
    await tabs.updateComplete;
    expect(tabs.diagnostics().warnings).toContain('tabTemplate:bad');
    (tabs as unknown as { layout: string }).layout = 'accordion';
    await tabs.updateComplete;
    expect(root(tabs).querySelector('[aria-expanded=true]')).not.toBeNull();
    for (let i = 0; i < 50; i++) {
      tabs.remove();
      document.body.append(tabs);
    }
    tabs.destroy();
    expect(tabs.isConnected).toBe(false);
  });
});

it('drops the fixed list width while collapsed', async () => {
  const tabs = document.createElement('war-tabs');
  tabs.orientation = 'vertical';
  tabs.listWidth = '10rem';
  document.body.append(tabs);
  await tabs.updateComplete;
  expect(tabs.style.getPropertyValue('--war-tabs-list-width')).toBe('10rem');
  tabs.collapsed = true;
  await tabs.updateComplete;
  expect(tabs.style.getPropertyValue('--war-tabs-list-width')).toBe('');
  tabs.remove();
});

it('places the actions menu under its tab', async () => {
  const tabs = document.createElement('war-tabs');
  tabs.items = [{ value: 'a', label: 'A' }];
  tabs.contextMenu = true;
  document.body.append(tabs);
  await tabs.updateComplete;
  tabs
    .shadowRoot!.querySelector('[role=tab]')!
    .dispatchEvent(
      new MouseEvent('contextmenu', { bubbles: true, cancelable: true }),
    );
  await tabs.updateComplete;
  await Promise.resolve();
  const menu = tabs.shadowRoot!.querySelector<HTMLElement>('.menu')!;
  expect(menu.style.top).not.toBe('');
  tabs.remove();
});
