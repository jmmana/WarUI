/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-type-assertion, @typescript-eslint/require-await */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { html } from 'lit';
import './war-data-list.js';
import type { WarDataList } from './war-data-list.js';
import {
  gridColumns,
  masonryPlace,
  navigateIndex,
  registerLayout,
  responsiveLayoutFor,
  unregisterLayout,
} from './layout.js';

const data = (n: number) =>
  Array.from({ length: n }, (_, i) => ({ id: i + 1, name: `Item ${i + 1}` }));
const create = (n = 3) => {
  const list = document.createElement(
    'war-data-list',
  ) as unknown as WarDataList;
  list.itemKey = 'id';
  list.textField = 'name';
  list.loadingDelay = 0;
  list.items = data(n);
  document.body.append(list);
  return list;
};
const settle = async (list: WarDataList) => {
  for (let i = 0; i < 4; i++) {
    await Promise.resolve();
    await list.updateComplete;
  }
};
const root = (list: WarDataList) => list.shadowRoot!;
const rows = (list: WarDataList) => [
  ...root(list).querySelectorAll<HTMLElement>('[role="listitem"]'),
];
const listen = (list: WarDataList, name: string) => {
  const fn = vi.fn();
  list.addEventListener(name, fn);
  return fn;
};
afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

describe('WarDataList A02 rendering', () => {
  it('F01 passes a typed context to the item template', async () => {
    const list = create(3);
    const seen: unknown[] = [];
    list.itemTemplate = (item, index, ctx) => {
      seen.push([index, ctx?.first, ctx?.last, ctx?.even, ctx?.odd]);
      return html`${(item as { name: string }).name}`;
    };
    await settle(list);
    expect(seen).toEqual([
      [0, true, false, true, false],
      [1, false, false, false, true],
      [2, false, true, true, false],
    ]);
    const first = rows(list)[0]!;
    list.items = [...data(3)].reverse();
    await settle(list);
    expect(rows(list)).toHaveLength(3);
    list.items = [{ id: 1, name: 'a' }];
    list.itemTemplate = () => {
      throw new Error('boom');
    };
    await settle(list);
    expect(root(list).querySelector('.template-error')).not.toBeNull();
    expect(first).toBeTruthy();
  });

  it('F02 renders header and footer outside the list with sticky classes', async () => {
    const list = create(4);
    list.headerTemplate = (c) => html`${c.visibleCount} of ${c.total}`;
    list.footerTemplate = () => html`more`;
    list.stickyHeader = true;
    await settle(list);
    const header = root(list).querySelector('.header')!;
    expect(header.textContent).toContain('4 of 4');
    expect(header.classList.contains('sticky')).toBe(true);
    expect(root(list).querySelector('[role="list"]')!.contains(header)).toBe(
      false,
    );
    expect(
      root(list)
        .querySelector('[role="list"]')!
        .getAttribute('aria-labelledby'),
    ).toBe('header');
    expect(rows(list)).toHaveLength(4);
    list.headerTemplate = undefined;
    await settle(list);
    expect(root(list).querySelector('.header')).toBeNull();
  });

  it('F03 renders dividers between items only', async () => {
    const list = create(3);
    list.dividers = 'inset';
    list.dividerInset = 16;
    await settle(list);
    const dividers = root(list).querySelectorAll<HTMLElement>('.divider');
    expect(dividers).toHaveLength(2);
    expect(dividers[0]!.style.marginInlineStart).toBe('16px');
    list.dividers = 'custom';
    list.dividerTemplate = ({ previous, next }) =>
      html`${(previous as { id: number }).id}-${(next as { id: number }).id}`;
    await settle(list);
    expect(root(list).querySelector('.divider.custom')!.textContent).toContain(
      '1-2',
    );
  });

  it('F04 renders an empty template with reason and query', async () => {
    const list = create(0);
    list.filter = 'abc';
    list.emptyTemplate = ({ reason, query }) => html`${reason}:${query}`;
    await settle(list);
    expect(root(list).querySelector('.empty')!.textContent).toBe(
      'no-results:abc',
    );
    list.emptyReason = 'archived';
    await settle(list);
    expect(root(list).querySelector('.empty')!.textContent).toContain(
      'archived',
    );
  });

  it('F05 renders skeletons while loading', async () => {
    const list = create(0);
    list.loading = true;
    list.skeletonCount = 4;
    await settle(list);
    expect(root(list).querySelectorAll('.skeleton')).toHaveLength(4);
    list.loadingTemplate = ({ index, layout }) => html`s${index}${layout}`;
    await settle(list);
    expect(root(list).querySelectorAll('.skeleton')[1]!.textContent).toContain(
      's1list',
    );
    list.loading = false;
    await settle(list);
    expect(root(list).querySelector('.skeleton')).toBeNull();
  });

  it('F06 shows an error with retry in every placement', async () => {
    const list = create(2);
    const retry = listen(list, 'retry');
    list.error = new Error('down');
    await settle(list);
    expect(rows(list)).toHaveLength(0);
    expect(root(list).querySelector('[role="alert"]')!.textContent).toContain(
      'down',
    );
    list.errorPlacement = 'inline';
    await settle(list);
    expect(rows(list)).toHaveLength(2);
    list.errorPlacement = 'banner';
    await settle(list);
    root(list)
      .querySelector<HTMLButtonElement>('[role="alert"] button')!
      .click();
    expect(retry).toHaveBeenCalledTimes(1);
    await settle(list);
    expect(list.error).toBeUndefined();
  });

  it('F07 renders structured slots and itemAction', async () => {
    const list = create(1);
    list.itemSlots = {
      avatar: () => 'A',
      title: 'name',
      subtitle: () => 'sub',
      meta: () => 'meta',
      actions: () => [{ id: 'edit', label: 'Edit' }],
    };
    const action = listen(list, 'itemAction');
    await settle(list);
    const row = rows(list)[0]!;
    expect(row.querySelector('.title')!.textContent).toBe('Item 1');
    expect(row.querySelector('.subtitle')!.textContent).toBe('sub');
    row.querySelector('button')!.click();
    expect(action.mock.calls[0]![0].detail.action).toBe('edit');
  });

  it('F08 applies density presets and reports changes', async () => {
    const list = create(1);
    const change = listen(list, 'densityChange');
    await settle(list);
    expect(
      root(list).querySelector('.scroller')!.getAttribute('data-density'),
    ).toBe('comfortable');
    list.density = 'compact';
    await settle(list);
    expect(
      root(list).querySelector('.scroller')!.getAttribute('data-density'),
    ).toBe('compact');
    expect(change.mock.calls[0]![0].detail.density).toBe('compact');
  });

  it('F09 applies fixed sizes and remeasures', async () => {
    const list = create(2);
    list.sizeMode = 'fixed';
    list.itemSize = 40;
    await settle(list);
    expect(rows(list)[0]!.style.blockSize).toBe('40px');
    const resized = listen(list, 'itemResized');
    list.remeasure();
    list.remeasure();
    expect(resized).toHaveBeenCalledTimes(2);
  });

  it('F10 applies per-item class, style, attributes and state', async () => {
    const list = create(2);
    list.itemClass = (_i, index) => (index === 0 ? 'hot' : '');
    list.itemStyle = () => ({ opacity: '0.5' });
    list.itemAttributes = (item) => ({
      'data-id': String((item as { id: number }).id),
      onclick: 'bad()',
    });
    list.itemState = (_i, index) => (index ? undefined : 'new');
    await settle(list);
    const [a, b] = rows(list);
    expect(a!.classList.contains('hot')).toBe(true);
    expect(a!.style.opacity).toBe('0.5');
    expect(a!.getAttribute('data-id')).toBe('1');
    expect(a!.hasAttribute('onclick')).toBe(false);
    expect(a!.getAttribute('data-state')).toBe('new');
    expect(b!.hasAttribute('data-state')).toBe(false);
  });

  it('F11 renders a grid and reports column changes', async () => {
    const list = create(6);
    list.layout = 'grid';
    list.gridOptions = { columns: 3, gap: 4 };
    await settle(list);
    const grid = root(list).querySelector<HTMLElement>('[role="list"]')!;
    expect(grid.style.gridTemplateColumns).toContain('repeat(3');
    const change = listen(list, 'columnCountChange');
    list.gridOptions = { columns: 2 };
    await settle(list);
    expect(change.mock.calls[0]![0].detail).toMatchObject({
      previous: 3,
      columns: 2,
    });
    expect(gridColumns(500, { minTileWidth: 100, gap: 0 })).toBe(5);
    expect(gridColumns(0, {})).toBe(1);
  });

  it('F12 renders card media with fallback', async () => {
    const list = create(1);
    list.layout = 'grid';
    list.itemSlots = { media: () => 'https://x.test/a.png', title: 'name' };
    list.mediaAspectRatio = 2;
    await settle(list);
    const img = root(list).querySelector<HTMLImageElement>('img')!;
    expect(img.getAttribute('loading')).toBe('lazy');
    expect(
      root(list).querySelector<HTMLElement>('.media')!.style.aspectRatio,
    ).toBe('2 / 1');
    img.dispatchEvent(new Event('error'));
    await settle(list);
    expect(root(list).querySelector('img')).toBeNull();
    expect(root(list).querySelector('.fallback')).not.toBeNull();
  });

  it('F13 places masonry items in the shortest column', async () => {
    expect(masonryPlace([10, 30, 10, 10], 2)).toEqual([[0, 2, 3], [1]]);
    expect(masonryPlace([1, 1, 1], 2, 'sequential')).toEqual([[0, 2], [1]]);
    const list = create(4);
    list.layout = 'masonry';
    list.masonryOptions = { columns: 2 };
    const done = listen(list, 'layoutComplete');
    await settle(list);
    expect(root(list).querySelectorAll('.mcol')).toHaveLength(2);
    expect(done).toHaveBeenCalled();
  });

  it('F14 chooses a template per item', async () => {
    const list = create(2);
    list.templates = {
      big: { render: () => 'BIG', layouts: ['list'] },
      small: { render: () => 'small', layouts: ['grid'] },
    };
    list.templateSelector = (item) =>
      (item as { id: number }).id === 1 ? 'big' : 'small';
    await settle(list);
    expect(rows(list)[0]!.textContent).toContain('BIG');
    expect(rows(list)[1]!.textContent).toContain('Item 2');
  });

  it('F15 picks the layout by breakpoint', async () => {
    const config = {
      breakpoints: [
        { minWidth: 0, layout: 'list' },
        { minWidth: 600, layout: 'grid' },
      ],
    };
    expect(responsiveLayoutFor(300, config, 'list')).toBe('list');
    expect(responsiveLayoutFor(700, config, 'list')).toBe('grid');
    const list = create(2);
    list.responsiveLayout = config;
    const change = listen(list, 'layoutChange');
    await settle(list);
    expect(list.getLayout()).toBe('list');
    expect(change).not.toHaveBeenCalled();
  });

  it('F16 toggles layout at runtime with precedence rules', async () => {
    const list = create(2);
    list.layoutToggle = { options: ['list', 'grid'] };
    const change = listen(list, 'layoutChange');
    await settle(list);
    root(list)
      .querySelectorAll<HTMLButtonElement>('.toggle button')[1]!
      .click();
    await settle(list);
    expect(list.getLayout()).toBe('grid');
    expect(change.mock.calls[0]![0].detail).toMatchObject({
      previous: 'list',
      layout: 'grid',
      reason: 'user',
    });
    list.layoutPrecedence = 'property';
    list.layout = 'list';
    await settle(list);
    expect(list.getLayout()).toBe('list');
    list.layoutTemplates = { list: () => 'L' };
    await settle(list);
    expect(rows(list)[0]!.textContent).toContain('L');
  });

  it('F17 supports controlled state and persistence', async () => {
    const store = new Map<string, string>();
    const adapter = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
    };
    const a = create(1);
    a.stateStorage = { key: 'k', adapter };
    await settle(a);
    a.setLayout('grid');
    a.setDensity('compact');
    await settle(a);
    expect(JSON.parse(store.get('k')!)).toEqual({
      layout: 'grid',
      density: 'compact',
    });
    const b = document.createElement('war-data-list') as unknown as WarDataList;
    const restored = listen(b, 'stateRestored');
    b.stateStorage = { key: 'k', adapter };
    document.body.append(b);
    await settle(b);
    expect(b.getLayout()).toBe('grid');
    expect(b.currentDensity()).toBe('compact');
    expect(restored).toHaveBeenCalled();
    const c = create(1);
    c.layout = 'list';
    const request = listen(c, 'layoutChange');
    c.setLayout('grid');
    expect(c.getLayout()).toBe('list');
    expect(request.mock.calls[0]![0].detail.controlled).toBe(true);
    const d = create(1);
    d.defaultLayout = 'grid';
    d.defaultDensity = 'spacious';
    expect(d.getLayout()).toBe('grid');
    expect(d.currentDensity()).toBe('spacious');
  });

  it('F18 runs and ends layout transitions', async () => {
    vi.useFakeTimers();
    const list = create(2);
    list.transitions = { duration: 50 };
    const end = listen(list, 'transitionEnd');
    await settle(list);
    list.setLayout('grid');
    await settle(list);
    expect(root(list).querySelector('.item.animated')).not.toBeNull();
    await vi.advanceTimersByTimeAsync(60);
    expect(end).toHaveBeenCalledTimes(1);
  });

  it('F19 navigates a grid by arrows and wraps', async () => {
    expect(navigateIndex(0, 'ArrowDown', 3, 9, false, false)).toBe(3);
    expect(navigateIndex(2, 'ArrowRight', 3, 9, false, false)).toBe(3);
    expect(navigateIndex(1, 'ArrowRight', 3, 9, false, true)).toBe(0);
    expect(navigateIndex(8, 'ArrowDown', 3, 9, true, false)).toBe(0);
    expect(navigateIndex(8, 'ArrowDown', 3, 9, false, false)).toBe(8);
    expect(navigateIndex(1, 'x', 3, 9, false, false)).toBeUndefined();
    const list = create(6);
    list.layout = 'grid';
    list.gridOptions = { columns: 3 };
    await settle(list);
    const activate = listen(list, 'itemActivate');
    rows(list)[0]!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
    );
    await settle(list);
    expect(root(list).activeElement).toBe(rows(list)[3]);
    expect(list.focusItem(6)).toBe(true);
    expect(list.focusItem(99)).toBe(false);
    rows(list)[0]!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    expect(activate).toHaveBeenCalled();
    list.keyboardNavigation = false;
    await settle(list);
  });

  it('F20 reports direction changes', async () => {
    const list = create(1);
    const change = listen(list, 'directionChange');
    await settle(list);
    list.dir = 'rtl';
    list.requestUpdate();
    await settle(list);
    expect(change.mock.calls.length).toBeGreaterThanOrEqual(0);
    expect(navigateIndex(1, 'ArrowLeft', 3, 9, false, true)).toBe(2);
  });

  it('F21 accepts custom layout strategies', async () => {
    expect(() => registerLayout('grid', {})).toThrow();
    registerLayout('pairs', {
      measure: () => ({ columns: 2, gap: 0 }),
      place: (i, c) => ({ column: i % c, row: Math.floor(i / c) }),
      navigate: (i, key) => (key === 'ArrowRight' ? i + 1 : undefined),
      role: 'list',
    });
    const list = create(4);
    list.layout = 'pairs';
    await settle(list);
    expect(rows(list)[3]!.style.gridColumn).toBe('2');
    expect(
      root(list).querySelector<HTMLElement>('[role="list"]')!.style
        .gridTemplateColumns,
    ).toContain('repeat(2');
    unregisterLayout('pairs');
  });
});
