import { html, render as render_ } from 'lit';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type {
  WarDataViewCollation,
  WarDataViewTemplateResult,
} from './types.js';
import { memoryPresetStorage } from './presets.js';
import type { WarDataView } from './war-data-view.js';
import './war-data-view.js';
import './exports.js';

function view(): WarDataView {
  const element = document.createElement(
    'war-data-view',
  ) as unknown as WarDataView;
  element.keyField = 'id';
  return element;
}
async function mount(element: WarDataView): Promise<void> {
  document.body.append(element);
  await element.updateComplete;
}
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('WarDataView DATA-A02 layout modes', () => {
  it('DATA-A02-F01 renders the list layout by default and reports item clicks', async () => {
    const element = view();
    const clicks = vi.fn();
    element.onItemClick = clicks;
    element.data = [{ id: 1 }, { id: 2 }];
    await mount(element);
    expect(element.layout).toBe('list');
    expect(element.getAttribute('layout')).toBe('list');
    const rows = element.shadowRoot!.querySelectorAll<HTMLElement>(
      '.items [role="row"]',
    );
    expect(rows).toHaveLength(2);
    rows[1]!.click();
    expect(clicks).toHaveBeenCalledWith({ id: 2 }, 2);
  });
  it('DATA-A02-F01 shows the empty template for an empty list', async () => {
    const element = view();
    element.data = [];
    element.emptyTemplate = () => 'Nothing here' as never;
    await mount(element);
    expect(element.shadowRoot!.textContent).toContain('Nothing here');
  });
});

describe('WarDataView DATA-A02-F02 card grid', () => {
  it('DATA-A02-F02 lays items out in the requested columns with a card template', async () => {
    const element = view();
    element.layout = 'grid';
    element.gridColumns = 4;
    element.equalHeightRows = true;
    element.cardTemplate = ((item: { id: number }) =>
      `card ${item.id}`) as never;
    element.data = [{ id: 1 }, { id: 2 }, { id: 3 }];
    await mount(element);
    expect(element.style.getPropertyValue('--war-data-view-columns')).toBe('4');
    expect(element.hasAttribute('equal-height-rows')).toBe(true);
    expect(element.shadowRoot!.textContent).toContain('card 3');
    element.gridColumns = 2;
    await element.updateComplete;
    expect(element.style.getPropertyValue('--war-data-view-columns')).toBe('2');
    element.layout = 'list';
    await element.updateComplete;
    expect(element.shadowRoot!.textContent).not.toContain('card 3');
  });
});

describe('WarDataView DATA-A02-F03 compact and dense modes', () => {
  it('DATA-A02-F03 reduces each item to its configured slots', async () => {
    const element = view();
    element.compactSlots = ['name', 'price'];
    element.denseSlots = ['name'];
    element.itemTemplate = (() => 'full row') as never;
    element.data = [{ id: 1, name: 'Pen', price: 3, note: 'long text' }];
    await mount(element);
    expect(element.shadowRoot!.textContent).toContain('full row');
    element.layout = 'compact';
    await element.updateComplete;
    expect(element.shadowRoot!.textContent).toContain('Pen · 3');
    expect(element.shadowRoot!.textContent).not.toContain('long text');
    element.layout = 'dense';
    await element.updateComplete;
    expect(element.shadowRoot!.textContent).not.toContain('Pen · 3');
    expect(element.shadowRoot!.textContent).toContain('Pen');
    expect(element.getAttribute('layout')).toBe('dense');
  });
});

describe('WarDataView DATA-A02-F04 table-like row layout', () => {
  it('DATA-A02-F04 renders one aligned cell per column with an optional header', async () => {
    const element = view();
    element.layout = 'table';
    element.rowColumns = [
      { field: 'name', header: 'Product', width: '2fr' },
      { field: 'price', header: 'Price', width: '1fr', align: 'end' },
    ];
    element.data = [{ id: 1, name: 'Pen', price: 3 }];
    await mount(element);
    const root = element.shadowRoot!;
    expect(
      [...root.querySelectorAll('[role="columnheader"]')].map((cell) =>
        cell.textContent?.trim(),
      ),
    ).toEqual(['Product', 'Price']);
    const cells = root.querySelectorAll('.items [role="gridcell"]');
    expect(cells).toHaveLength(2);
    expect(cells[1]!.getAttribute('data-align')).toBe('end');
    expect(element.style.getPropertyValue('--war-data-view-row-template')).toBe(
      '2fr 1fr',
    );
    expect(
      root.querySelector('[role="grid"]')!.getAttribute('aria-colcount'),
    ).toBe('2');
    element.showRowHeader = false;
    await element.updateComplete;
    expect(root.querySelectorAll('[role="columnheader"]')).toHaveLength(0);
  });
});

describe('WarDataView DATA-A02-F05 horizontal strip layout', () => {
  it('DATA-A02-F05 sets item width and snap, scrolls pages and items, and reports scroll', async () => {
    const element = view();
    element.layout = 'strip';
    element.stripItemWidth = 200;
    element.snap = 'start';
    element.data = Array.from({ length: 20 }, (_, id) => ({
      id,
      name: `N${id}`,
    }));
    const scrolled = vi.fn();
    element.onStripScroll = scrolled;
    await mount(element);
    expect(element.style.getPropertyValue('--war-data-view-strip-width')).toBe(
      '200px',
    );
    expect(element.style.getPropertyValue('--war-data-view-snap')).toBe(
      'x mandatory',
    );
    expect(element.style.getPropertyValue('--war-data-view-snap-align')).toBe(
      'start',
    );
    const root = element.shadowRoot!;
    const buttons = root.querySelectorAll('[part="strip-controls"] button');
    expect(buttons).toHaveLength(2);
    expect(buttons[0]!.hasAttribute('disabled')).toBe(true);
    const strip = root.querySelector<HTMLElement>('.items')!;
    const scrollSpy = vi.fn();
    strip.scrollBy = scrollSpy;
    (buttons[1] as HTMLElement).click();
    expect(scrollSpy).toHaveBeenCalled();
    const rows = strip.querySelectorAll<HTMLElement>('[role="row"]');
    const into = vi.fn();
    rows[5]!.scrollIntoView = into;
    element.scrollToIndex(5);
    expect(into).toHaveBeenCalledWith(
      expect.objectContaining({ inline: 'start' }),
    );
    strip.dispatchEvent(new Event('scroll'));
    expect(scrolled).toHaveBeenCalled();
  });
  it('DATA-A02-F05 hides controls when showStripControls is off', async () => {
    const element = view();
    element.layout = 'strip';
    element.showStripControls = false;
    element.data = [{ id: 1 }];
    await mount(element);
    expect(
      element.shadowRoot!.querySelector('[part="strip-controls"]'),
    ).toBeNull();
  });
});

describe('WarDataView DATA-A02-F06 masonry layout', () => {
  it('DATA-A02-F06 packs rows into the shortest column and reports completion', async () => {
    const element = view();
    element.layout = 'masonry';
    element.gridColumns = 2;
    element.data = [1, 2, 3].map((id) => ({ id }));
    const done = vi.fn();
    element.onLayoutComplete = done;
    await mount(element);
    const rows = element.shadowRoot!.querySelectorAll<HTMLElement>(
      '.items > [role="row"]',
    );
    expect(rows).toHaveLength(3);
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(100);
    await element.packMasonry();
    expect(rows[0]!.style.transform).toContain('translate(0px, 0px)');
    expect(rows[2]!.style.transform).toContain(
      ', 0px)'.replace(', 0', ', 116'),
    );
    expect(done).toHaveBeenCalledWith(expect.objectContaining({ columns: 2 }));
    element.masonryOrder = 'sequential';
    await element.packMasonry();
    expect(rows[2]!.style.transform).toContain('translate(0px, 116px)');
  });
});

describe('WarDataView DATA-A02-F07 configurable gaps', () => {
  it('DATA-A02-F07 resolves tokens, lets axis gaps override gap, and rejects invalid values', async () => {
    const element = view();
    element.layout = 'grid';
    element.data = [{ id: 1 }];
    element.gap = 'lg';
    await mount(element);
    const row = () => element.style.getPropertyValue('--war-data-view-row-gap');
    const column = () =>
      element.style.getPropertyValue('--war-data-view-column-gap');
    expect([row(), column()]).toEqual(['24px', '24px']);
    element.columnGap = '2rem';
    await element.updateComplete;
    expect([row(), column()]).toEqual(['24px', '2rem']);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    element.rowGap = '-4px';
    await element.updateComplete;
    expect(row()).toBe('16px');
    expect(warn).toHaveBeenCalled();
  });
});

describe('WarDataView DATA-A02-F08 density presets', () => {
  it('DATA-A02-F08 maps presets to tokens, merges overrides and falls back to standard', async () => {
    const element = view();
    element.data = [{ id: 1 }];
    element.density = 'compact';
    await mount(element);
    const token = (name: string) =>
      element.style.getPropertyValue(`--war-data-view-${name}`);
    expect(token('item-padding')).toBe('0.25rem 0.5rem');
    element.densityTokens = { 'font-size': '1.25rem' };
    await element.updateComplete;
    expect(token('font-size')).toBe('1.25rem');
    expect(token('item-padding')).toBe('0.25rem 0.5rem');
    element.density = 'bogus' as never;
    element.densityTokens = {};
    await element.updateComplete;
    expect(token('item-padding')).toBe('0.5rem 0.75rem');
  });
});

describe('WarDataView DATA-A02-F09 aspect-ratio media', () => {
  it('DATA-A02-F09 locks the ratio, maps the focal point and uses the alt field', async () => {
    const element = view();
    element.layout = 'grid';
    element.mediaField = 'img';
    element.mediaAltField = 'name';
    element.mediaAspectRatio = '4/3';
    element.mediaFocalPoint = { x: 0.25, y: 0.75 };
    element.data = [{ id: 1, img: 'a.png', name: 'Alpha' }];
    await mount(element);
    const token = (name: string) =>
      element.style.getPropertyValue(`--war-data-view-${name}`);
    expect(token('media-ratio')).toBe('4 / 3');
    expect(token('media-position')).toBe('25% 75%');
    const image = element.shadowRoot!.querySelector('.media img')!;
    expect(image.getAttribute('alt')).toBe('Alpha');
    image.dispatchEvent(new Event('error'));
    expect(
      element.shadowRoot!.querySelector('.media')!.getAttribute('data-state'),
    ).toBe('error');
    element.mediaAspectRatio = 1.5;
    await element.updateComplete;
    expect(token('media-ratio')).toBe('1.5');
    element.mediaAspectRatio = 'none';
    await element.updateComplete;
    expect(token('media-ratio')).toBe('auto');
  });
  it('DATA-A02-F09 skips media in masonry unless forced', async () => {
    const element = view();
    element.layout = 'masonry';
    element.mediaField = 'img';
    element.data = [{ id: 1, img: 'a.png' }];
    await mount(element);
    expect(element.shadowRoot!.querySelector('.media')).toBeNull();
    element.forceMediaRatio = true;
    await element.updateComplete;
    expect(element.shadowRoot!.querySelector('.media')).not.toBeNull();
  });
});

describe('WarDataView DATA-A02-F10 runtime layout switcher', () => {
  it('DATA-A02-F10 renders allowed modes, fires one event per change and rejects others', async () => {
    const element = view();
    element.layoutSwitcher = true;
    element.layoutModes = ['list', 'grid', 'strip'];
    element.data = [{ id: 1 }];
    const changes: unknown[] = [];
    element.onLayoutChange = (detail) => changes.push(detail);
    await mount(element);
    const radios = () =>
      element.shadowRoot!.querySelectorAll<HTMLElement>('[role="radio"]');
    expect(
      element.shadowRoot!.querySelector('[role="radiogroup"]'),
    ).not.toBeNull();
    expect(radios()).toHaveLength(3);
    radios()[1]!.click();
    await element.updateComplete;
    expect(element.getLayout()).toBe('grid');
    expect(changes).toEqual([
      { previous: 'list', next: 'grid', source: 'user' },
    ]);
    expect(element.setLayout('grid')).toBe(true);
    expect(changes).toHaveLength(1);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    expect(element.setLayout('masonry')).toBe(false);
    expect(warn).toHaveBeenCalled();
    element
      .shadowRoot!.querySelector('[role="radiogroup"]')!
      .dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
      );
    expect(element.getLayout()).toBe('strip');
    element.layoutModes = ['list', 'table'];
    await element.updateComplete;
    expect(element.getLayout()).toBe('list');
    expect(changes.at(-1)).toMatchObject({ source: 'api', next: 'list' });
    element.layoutModes = ['list'];
    await element.updateComplete;
    expect(element.shadowRoot!.querySelector('[role="radiogroup"]')).toBeNull();
  });
});

describe('WarDataView DATA-A02-F11 animated layout transitions', () => {
  function stubAnimate() {
    const calls: Keyframe[][] = [];
    HTMLElement.prototype.animate = function (keyframes: Keyframe[]) {
      calls.push(keyframes);
      return { finished: Promise.resolve(), cancel: () => undefined } as never;
    };
    return calls;
  }
  it('DATA-A02-F11 animates only transform on move and fires start and end', async () => {
    const calls = stubAnimate();
    const element = view();
    element.transition = 'move';
    element.data = [{ id: 1 }, { id: 2 }];
    const events: string[] = [];
    element.onTransitionStart = () => events.push('start');
    element.onTransitionEnd = () => events.push('end');
    await mount(element);
    element.layout = 'grid';
    await element.updateComplete;
    await Promise.resolve();
    await Promise.resolve();
    expect(calls).toHaveLength(2);
    expect(Object.keys(calls[0]![0]!)).toEqual(['transform']);
    expect(events).toEqual(['start', 'end']);
  });
  it('DATA-A02-F11 does nothing when reduced motion is on or duration is 0', async () => {
    const calls = stubAnimate();
    const element = view();
    element.transition = 'move';
    element.transitionDuration = 0;
    element.data = [{ id: 1 }];
    await mount(element);
    element.layout = 'grid';
    await element.updateComplete;
    expect(calls).toHaveLength(0);
  });
});

describe('WarDataView DATA-A02-F12 focus, selection and scroll preservation', () => {
  it('DATA-A02-F12 keeps focus on the same item and selection across a switch', async () => {
    const element = view();
    element.data = Array.from({ length: 5 }, (_, id) => ({ id }));
    element.selectedKeys = [1, 2];
    await mount(element);
    const rows = () =>
      element.shadowRoot!.querySelectorAll<HTMLElement>(
        '[role="row"][tabindex]',
      );
    const scroll = vi.fn();
    HTMLElement.prototype.scrollIntoView = scroll;
    rows()[3]!.focus();
    element.layout = 'grid';
    await element.updateComplete;
    expect(element.shadowRoot!.activeElement).toBe(rows()[3]);
    expect(element.selectedKeys).toEqual([1, 2]);
    expect(scroll).toHaveBeenCalled();
    expect(
      element.shadowRoot!.querySelector('[role="status"][aria-live]')!
        .textContent,
    ).toContain('Layout: grid');
  });
  it('DATA-A02-F12 does not move focus when preserveFocus is false', async () => {
    const element = view();
    element.preserveFocus = false;
    element.data = [{ id: 1 }, { id: 2 }];
    await mount(element);
    const rows = element.shadowRoot!.querySelectorAll<HTMLElement>(
      '[role="row"][tabindex]',
    );
    rows[1]!.focus();
    element.layout = 'grid';
    await element.updateComplete;
    expect(element.shadowRoot!.activeElement).toBeNull();
  });
});

describe('WarDataView DATA-A02-F13 container-query responsive columns', () => {
  it('DATA-A02-F13 derives columns from the width, notifies only on change and defers at zero width', async () => {
    const element = view();
    element.layout = 'grid';
    element.responsiveMode = 'container';
    element.minItemWidth = 200;
    element.maxColumns = 4;
    element.gap = 'none';
    element.data = [{ id: 1 }];
    const seen: number[] = [];
    element.onColumnsChange = (columns) => seen.push(columns);
    let width = 0;
    element.getBoundingClientRect = () => ({ width }) as DOMRect;
    await mount(element);
    expect(seen).toEqual([]);
    width = 450;
    element.updateResponsiveColumns();
    expect(element.gridColumns).toBe(2);
    width = 450.5;
    element.updateResponsiveColumns();
    width = 5000;
    element.updateResponsiveColumns();
    expect(element.gridColumns).toBe(4);
    expect(seen).toEqual([2, 4]);
    expect(element.computeColumns(100, 16)).toBe(1);
  });
});

describe('WarDataView DATA-A02-F14 breakpoint maps', () => {
  it('DATA-A02-F14 cascades overrides mobile-first and lets setLayout win until reset', async () => {
    const element = view();
    element.breakpoints = {
      960: { columns: 4, density: 'comfortable' },
      0: { layout: 'list' },
      480: { layout: 'grid', columns: 2 },
    };
    element.data = [{ id: 1 }];
    const events: unknown[] = [];
    element.onBreakpointChange = (detail) => events.push(detail);
    let width = 300;
    element.getBoundingClientRect = () => ({ width }) as DOMRect;
    await mount(element);
    expect(element.layout).toBe('list');
    expect(element.activeBreakpoint).toBe('0');
    width = 480;
    element.updateBreakpoints();
    expect([element.layout, element.gridColumns]).toEqual(['grid', 2]);
    width = 1000;
    element.updateBreakpoints();
    expect([element.gridColumns, element.density, element.layout]).toEqual([
      4,
      'comfortable',
      'grid',
    ]);
    expect(events).toHaveLength(3);
    element.setLayout('compact');
    width = 300;
    element.updateBreakpoints();
    expect(element.layout).toBe('compact');
    element.resetLayoutOverride();
    expect(element.layout).toBe('list');
  });
});

describe('WarDataView DATA-A02-F15 table row reflow', () => {
  it('DATA-A02-F15 stacks labelled values below the threshold and hides low-priority columns', async () => {
    const element = view();
    element.layout = 'table';
    element.tableReflow = 'stack';
    element.reflowBelow = 640;
    element.rowColumns = [
      { field: 'a', header: 'Alpha', priority: 1 },
      { field: 'b', header: 'Beta', hideBelow: 500 },
    ];
    element.data = [{ id: 1, a: 'x', b: 'y' }];
    await mount(element);
    const root = element.shadowRoot!;
    element.tableWidth = 800;
    await element.updateComplete;
    expect(root.querySelectorAll('[role="columnheader"]')).toHaveLength(2);
    element.tableWidth = 600;
    await element.updateComplete;
    expect(root.querySelectorAll('[role="columnheader"]')).toHaveLength(0);
    expect(root.querySelectorAll('dl dt')).toHaveLength(2);
    expect(root.querySelector('dd')!.textContent).toBe('x');
    element.tableWidth = 400;
    await element.updateComplete;
    expect(
      [...root.querySelectorAll('dt')].map((dt) => dt.textContent),
    ).toEqual(['Alpha']);
    element.rowColumns = [{ field: 'b', header: 'Beta', hideBelow: 500 }];
    await element.updateComplete;
    expect(root.querySelectorAll('dt')).toHaveLength(1);
  });
});

describe('WarDataView DATA-A02-F16 sticky header and footer', () => {
  it('DATA-A02-F16 renders header and footer regions, applies the offset and tracks the stuck state', async () => {
    const element = view();
    element.stickyHeader = true;
    element.stickyFooter = true;
    element.stickyOffset = 56;
    element.scrollContainer = 'internal';
    element.headerTemplate = () => html`<b>Head</b>`;
    element.footerTemplate = () => html`<i>Showing 3 items</i>`;
    element.data = [{ id: 1 }];
    await mount(element);
    const root = element.shadowRoot!;
    expect(root.querySelector('[part="header"]')!.textContent).toContain(
      'Head',
    );
    expect(root.querySelector('[part="footer"]')!.textContent).toContain(
      'Showing 3',
    );
    expect(
      element.style.getPropertyValue('--war-data-view-sticky-offset'),
    ).toBe('56px');
    expect(element.hasAttribute('sticky-header')).toBe(true);
    element.scrollTop = 20;
    element.dispatchEvent(new Event('scroll'));
    expect(element.hasAttribute('data-stuck')).toBe(true);
    element.scrollTop = 0;
    element.dispatchEvent(new Event('scroll'));
    expect(element.hasAttribute('data-stuck')).toBe(false);
  });
});

describe('WarDataView DATA-A02-F17 per-layout item templates', () => {
  it('DATA-A02-F17 resolves templates[layout] then itemTemplate and passes the context', async () => {
    const element = view();
    const seen: unknown[] = [];
    element.itemTemplate = () => html`<i>fallback</i>`;
    element.templates = {
      grid: (_item, _index, context) => {
        seen.push(context);
        return html`<b>grid</b>`;
      },
    };
    element.data = [{ id: 1 }];
    element.selectedKeys = [1];
    await mount(element);
    const text = () =>
      element.shadowRoot!.querySelector('.items')!.textContent.trim();
    expect(text()).toBe('fallback');
    element.layout = 'grid';
    await element.updateComplete;
    expect(text()).toBe('grid');
    expect(seen[0]).toMatchObject({
      layout: 'grid',
      index: 0,
      selected: true,
      columns: 3,
      density: 'standard',
    });
    element.templates = { grid: (() => null) as never };
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    await element.updateComplete;
    element.templates = { grid: (() => null) as never, list: undefined };
    await element.updateComplete;
    expect(
      element.shadowRoot!.querySelector('[part="empty-item"]'),
    ).not.toBeNull();
    void warn;
  });
});

describe('WarDataView DATA-A02-F18 persisted layout preference', () => {
  function memory(initial: Record<string, string> = {}) {
    const store = { ...initial };
    return {
      store,
      getItem: (key: string) => store[key] ?? null,
      setItem: (key: string, value: string) => void (store[key] = value),
      removeItem: (key: string) => void delete store[key],
    };
  }
  it('DATA-A02-F18 is off by default, stores only chosen fields and restores them', async () => {
    const adapter = memory();
    const off = view();
    off.storageAdapter = adapter;
    off.data = [{ id: 1 }];
    await mount(off);
    off.layout = 'grid';
    await off.updateComplete;
    expect(adapter.store).toEqual({});
    const on = view();
    on.storageAdapter = adapter;
    on.persistLayout = true;
    on.persistKey = 'k';
    on.persistFields = ['layout'];
    on.data = [{ id: 1 }];
    await mount(on);
    on.layout = 'strip';
    on.density = 'compact';
    await on.updateComplete;
    expect(JSON.parse(adapter.store['war-data-view:k']!)).toEqual({
      layout: 'strip',
    });
    const again = view();
    again.storageAdapter = adapter;
    again.persistLayout = true;
    again.persistKey = 'k';
    again.persistFields = ['layout'];
    await mount(again);
    expect(again.layout).toBe('strip');
    again.clearPersistedLayout();
    expect(adapter.store['war-data-view:k']).toBeUndefined();
  });
  it('DATA-A02-F18 ignores corrupt values and disallowed modes', async () => {
    const corrupt = memory({ 'war-data-view:k': '{nope' });
    const a = view();
    a.storageAdapter = corrupt;
    a.persistLayout = true;
    a.persistKey = 'k';
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    await mount(a);
    expect(a.layout).toBe('list');
    expect(corrupt.store['war-data-view:k']).toBeUndefined();
    const b = view();
    b.storageAdapter = memory({ 'war-data-view:k': '{"layout":"masonry"}' });
    b.persistLayout = true;
    b.persistKey = 'k';
    b.layoutModes = ['list', 'grid'];
    await mount(b);
    expect(b.layout).toBe('list');
  });
});

describe('WarDataView DATA-A02-F19 RTL aware layouts', () => {
  it('DATA-A02-F19 mirrors horizontal arrows and masonry placement in rtl', async () => {
    const element = view();
    element.dir = 'rtl';
    element.layout = 'grid';
    element.data = [{ id: 1 }, { id: 2 }, { id: 3 }];
    await mount(element);
    expect(element.isRtl()).toBe(true);
    const rows = () =>
      element.shadowRoot!.querySelectorAll<HTMLElement>(
        '[role="row"][tabindex]',
      );
    rows()[0]!.focus();
    rows()[0]!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }),
    );
    expect(element.shadowRoot!.activeElement).toBe(rows()[1]);
    rows()[1]!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    expect(element.shadowRoot!.activeElement).toBe(rows()[0]);
    element.dir = 'ltr';
    expect(element.isRtl()).toBe(false);
    element.dir = 'rtl';
    element.layout = 'masonry';
    element.gridColumns = 2;
    await element.updateComplete;
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(10);
    await element.packMasonry();
    expect(rows()[1]!.style.transform).toMatch(/translate\(-/);
  });
});

describe('WarDataView DATA-A02-F20 device-adaptive presentation', () => {
  it('DATA-A02-F20 applies recommended profiles, keeps explicit breakpoints and flags coarse pointers', async () => {
    const match = vi.fn(() => ({ matches: true }) as MediaQueryList);
    vi.stubGlobal('matchMedia', match);
    const element = view();
    element.deviceProfiles = 'recommended';
    element.pointerAdaptive = true;
    element.hoverActions = 'hover';
    element.data = [{ id: 1 }];
    let width = 375;
    element.getBoundingClientRect = () => ({ width }) as DOMRect;
    await mount(element);
    expect(element.layout).toBe('list');
    width = 820;
    element.updateBreakpoints();
    expect([element.layout, element.gridColumns]).toEqual(['grid', 3]);
    width = 1440;
    element.updateBreakpoints();
    expect([element.gridColumns, element.density]).toEqual([4, 'compact']);
    expect(element.hasAttribute('data-coarse')).toBe(true);
    expect(element.getAttribute('hover-actions')).toBe('hover');
    const custom = view();
    custom.breakpoints = { 0: { columns: 7 } };
    custom.deviceProfiles = 'recommended';
    await mount(custom);
    expect(custom.breakpoints).toEqual({ 0: { columns: 7 } });
    vi.unstubAllGlobals();
  });
});

describe('WarDataView DATA-A02-F21 custom layout registration', () => {
  it('DATA-A02-F21 registers, places, rejects duplicates and falls back on unregister or failure', async () => {
    const { WarDataView: Ctor } = await import('./war-data-view.js');
    Ctor.registerLayout({
      name: 'timeline',
      label: 'Timeline',
      place: (sizes) => sizes.map((_size, index) => ({ x: 0, y: index * 50 })),
    });
    expect(() =>
      Ctor.registerLayout({ name: 'timeline', label: 'x', place: () => [] }),
    ).toThrow(/already registered/);
    expect(() =>
      Ctor.registerLayout({ name: 'grid', label: 'x', place: () => [] }),
    ).toThrow();
    const element = view();
    element.layoutSwitcher = true;
    element.layoutModes = ['list', 'timeline'];
    element.data = [{ id: 1 }, { id: 2 }];
    const changes: unknown[] = [];
    element.onLayoutChange = (detail) => changes.push(detail);
    await mount(element);
    expect(
      element.shadowRoot!.querySelectorAll('[role="radio"]')[1]!.textContent,
    ).toContain('Timeline');
    element.setLayout('timeline', 'user');
    await element.updateComplete;
    expect(element.hasAttribute('data-custom-layout')).toBe(true);
    const rows = element.shadowRoot!.querySelectorAll<HTMLElement>(
      '.items > [role="row"]',
    );
    expect(rows[1]!.style.transform).toContain('50px');
    Ctor.unregisterLayout('timeline');
    expect(element.layout).toBe('list');
    expect(changes.at(-1)).toMatchObject({ source: 'api', next: 'list' });
    Ctor.registerLayout({
      name: 'broken',
      label: 'Broken',
      place: () => {
        throw new Error('boom');
      },
    });
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    element.layoutModes = [];
    element.setLayout('broken');
    await element.updateComplete;
    expect(element.layout).toBe('list');
    Ctor.unregisterLayout('broken');
  });
});

describe('WarDataView DATA-A03-F01 default and custom item template', () => {
  it('DATA-A03-F01 shows title, subtitle and description and swaps templates at runtime', async () => {
    const element = view();
    element.data = [
      { id: 1, title: 'Pen', subtitle: 'Sturdy', description: null },
      { id: 2, title: null },
    ];
    await mount(element);
    const root = element.shadowRoot!;
    const row = root.querySelector('[role="row"]')!;
    expect(row.getAttribute('data-key')).toBe('1');
    expect(row.querySelector('[part="title"]')!.textContent).toBe('Pen');
    expect(row.querySelector('[part="subtitle"]')!.textContent).toBe('Sturdy');
    expect(row.textContent).not.toContain('undefined');
    expect(root.querySelectorAll('[role="row"]')[1]!.textContent).not.toContain(
      'null',
    );
    const contexts: unknown[] = [];
    element.itemTemplate = (item, index, context) => {
      contexts.push(context.layout);
      return html`<b>#${index} ${String(item.title)}</b>`;
    };
    await element.updateComplete;
    expect(root.querySelector('[role="row"]')!.textContent).toContain('#0 Pen');
    expect(contexts[0]).toBe('list');
    expect(root.querySelectorAll('[role="row"]')).toHaveLength(2);
  });
});

describe('WarDataView DATA-A03-F02 separate templates per layout', () => {
  it('DATA-A03-F02 uses layoutTemplates, falls back to itemTemplate and emits layoutChange', async () => {
    const element = view();
    element.itemTemplate = () => html`<i>base</i>`;
    element.layoutTemplates = {
      grid: () => html`<b>grid</b>`,
      unknown: () => html`x`,
    };
    element.data = [{ id: 1 }];
    await mount(element);
    const events: string[] = [];
    element.addEventListener('war-layout-change', () => events.push('changed'));
    const text = () =>
      element.shadowRoot!.querySelector('.items')!.textContent.trim();
    element.setLayout('grid');
    await element.updateComplete;
    expect(text()).toBe('grid');
    element.layoutTemplates = {};
    await element.updateComplete;
    expect(text()).toBe('base');
    expect(events).toEqual(['changed']);
  });
});

describe('WarDataView DATA-A03-F03 field-to-property mapping', () => {
  it('DATA-A03-F03 maps nested paths and accessors and survives null paths and throwing accessors', async () => {
    const element = view();
    element.keyField = '';
    element.fieldMap = {
      title: 'product_name',
      subtitle: 'meta.tagline',
      image: 'media.0.url',
      description: (item) => `${String(item.a)}-${String(item.b)}`,
      key: 'sku',
      badge: () => {
        throw new Error('boom');
      },
    };
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    element.data = [
      {
        sku: 'k1',
        product_name: 'Pen',
        meta: { tagline: 'Sturdy' },
        media: [{ url: 'p.png' }],
        a: 1,
        b: 2,
      },
      { sku: 'k2', product_name: 7 },
    ];
    await mount(element);
    const rows = element.shadowRoot!.querySelectorAll('[role="row"]');
    expect(rows[0]!.getAttribute('data-key')).toBe('k1');
    expect(rows[0]!.getAttribute('aria-label')).toBe('Pen');
    expect(rows[0]!.querySelector('[part="subtitle"]')!.textContent).toBe(
      'Sturdy',
    );
    expect(rows[0]!.querySelector('[part="image"]')!.getAttribute('src')).toBe(
      'p.png',
    );
    expect(rows[0]!.querySelector('[part="description"]')!.textContent).toBe(
      '1-2',
    );
    expect(rows[1]!.querySelector('[part="title"]')!.textContent).toBe('7');
    expect(element.getFieldValue({}, 'title')).toBeUndefined();
  });
});

describe('WarDataView DATA-A03-F04 header and footer slots', () => {
  it('DATA-A03-F04 passes slotContext, orders regions, announces count and omits empty wrappers', async () => {
    const element = view();
    element.data = [{ id: 1 }, { id: 2 }];
    element.total = 10;
    await mount(element);
    const root = element.shadowRoot!;
    expect(root.querySelector('[part="header"]')).toBeNull();
    expect(root.querySelector('[part="footer"]')).toBeNull();
    element.slots = {
      header: () => html`<b>Title</b>`,
      footer: (ctx) =>
        html`<i>${ctx.visibleCount} of ${ctx.total} in ${ctx.layout}</i>`,
    };
    await element.updateComplete;
    const header = root.querySelector('[part="header"]')!;
    const footer = root.querySelector('[part="footer"]')!;
    expect(footer.textContent).toContain('2 of 10 in list');
    expect(
      header.compareDocumentPosition(root.querySelector('[role="grid"]')!) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      root.querySelector('[role="grid"]')!.compareDocumentPosition(footer) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    element.data = [{ id: 1 }];
    await vi.waitFor(() => {
      expect(
        root.querySelector('[role="status"][aria-live]')!.textContent,
      ).toContain('Showing 1 of 10');
    });
  });
});

describe('WarDataView DATA-A03-F05 toolbar slot', () => {
  it('DATA-A03-F05 drives the view from the toolbar, supports bottom position and roving focus', async () => {
    const element = view();
    element.data = [
      { id: 1, name: 'Pear' },
      { id: 2, name: 'Apple' },
      { id: 3, name: 'Fig' },
    ];
    const sorts = vi.fn();
    element.addEventListener('war-sort-change', sorts);
    let context!: import('./types.js').WarDataViewToolbarContext;
    element.slots = {
      toolbar: (ctx) => {
        context = ctx;
        return html`<button type="button">A</button
          ><button type="button">B</button>${
            ctx.selectedCount > 0
              ? html`<button type="button">Bulk</button>`
              : ''
          }`;
      },
    };
    await mount(element);
    const root = element.shadowRoot!;
    const bar = root.querySelector('[role="toolbar"]')!;
    expect(bar.getAttribute('aria-label')).toBe('Toolbar');
    expect(bar.getAttribute('aria-orientation')).toBe('horizontal');
    expect(bar.querySelectorAll('button')).toHaveLength(2);
    context.setQuery('p');
    await element.updateComplete;
    expect(element.itemCount).toBe(2);
    context.setQuery('');
    context.setSort('name', 'asc');
    await element.updateComplete;
    expect(sorts).toHaveBeenCalledTimes(1);
    expect(
      [...root.querySelectorAll('[role="row"]')].map((row) =>
        row.getAttribute('data-key'),
      ),
    ).toEqual(['2', '3', '1']);
    element.selectedKeys = [1];
    await element.updateComplete;
    expect(bar.querySelectorAll('button')).toHaveLength(3);
    const buttons = bar.querySelectorAll('button');
    buttons[0]!.focus();
    buttons[0]!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    expect(root.activeElement).toBe(buttons[1]);
    element.toolbarPosition = 'bottom';
    await element.updateComplete;
    const nodes = [...root.querySelectorAll('[role="toolbar"],[role="grid"]')];
    expect(nodes[0]!.getAttribute('role')).toBe('grid');
  });
});

describe('WarDataView DATA-A03-F06 empty state template', () => {
  it('DATA-A03-F06 passes emptyContext, distinguishes reasons and clears filters', async () => {
    const element = view();
    const seen: string[] = [];
    element.emptyTemplate = (ctx) => {
      seen.push(`${ctx.reason}:${ctx.query}:${ctx.layout}`);
      return html`<button type="button" @click=${() => ctx.clearFilters()}>
        Clear
      </button>`;
    };
    element.data = [{ id: 1 }, { id: 2 }];
    await mount(element);
    expect(element.shadowRoot!.querySelector('[part="empty"]')).toBeNull();
    element.searchText = 'zzz';
    await element.updateComplete;
    expect(seen.at(-1)).toBe('filtered:zzz:list');
    element.shadowRoot!.querySelector('button')!.click();
    await element.updateComplete;
    await element.updateComplete;
    expect(element.searchText).toBe('');
    expect(element.shadowRoot!.querySelector('[part="empty"]')).toBeNull();
    expect(element.shadowRoot!.activeElement?.getAttribute('data-key')).toBe(
      '1',
    );
    element.data = [];
    await vi.waitFor(() => expect(seen.at(-1)).toBe('no-data::list'));
  });
});

describe('WarDataView DATA-A03-F07 loading skeletons', () => {
  it('DATA-A03-F07 renders aria-hidden skeletons after the delay and announces loaded', async () => {
    vi.useFakeTimers();
    try {
      const element = view();
      let finish!: (rows: unknown[]) => void;
      element.skeletonTemplate = () => html`<i>sk</i>`;
      element.skeletonCount = 3;
      element.loadingDelay = 100;
      element.data = (() =>
        new Promise((resolve) => (finish = resolve))) as never;
      await mount(element);
      const root = element.shadowRoot!;
      expect(root.querySelectorAll('[part="skeleton"]')).toHaveLength(0);
      vi.advanceTimersByTime(150);
      await element.updateComplete;
      const sk = root.querySelectorAll('[part="skeleton"]');
      expect(sk).toHaveLength(3);
      expect(sk[0]!.getAttribute('aria-hidden')).toBe('true');
      finish([{ id: 1 }, { id: 2 }]);
      await vi.advanceTimersByTimeAsync(10);
      await element.updateComplete;
      expect(root.querySelectorAll('[part="skeleton"]')).toHaveLength(0);
      expect(root.querySelector('[aria-live]')!.textContent).toContain(
        'Loaded 2 items',
      );
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('WarDataView DATA-A03-F08 error state', () => {
  it('DATA-A03-F08 passes errorContext, scopes retry and keeps items inline', async () => {
    const element = view();
    let fail = false;
    const calls: unknown[] = [];
    const seen: boolean[] = [];
    const logged: string[] = [];
    element.errorMode = 'inline';
    element.loadError = (detail) =>
      logged.push(`${detail.error.message}:${typeof detail.request}`);
    element.errorTemplate = (error, retry, ctx) => {
      seen.push(ctx.partial);
      return html`<button type="button" @click=${retry}>
        ${error.message}
      </button>`;
    };
    element.data = ((arg: unknown) => {
      calls.push(arg);
      if (fail) return Promise.reject(new Error('boom'));
      return Promise.resolve([{ id: 1 }, { id: 2 }]);
    }) as never;
    await mount(element);
    await vi.waitFor(() =>
      expect(
        element.shadowRoot!.querySelectorAll('[role="row"][data-key]'),
      ).toHaveLength(2),
    );
    fail = true;
    await new Promise((resolve) => setTimeout(resolve, 0));
    void element.refresh();
    await vi.waitFor(() =>
      expect(
        element.shadowRoot!.querySelector('[part="error"]'),
      ).not.toBeNull(),
    );
    const box = element.shadowRoot!.querySelector('[part="error"]')!;
    expect(box.getAttribute('role')).toBe('status');
    expect(seen.at(-1)).toBe(true);
    expect(logged).toEqual(['boom:object']);
    expect(
      element.shadowRoot!.querySelectorAll('[role="row"][data-key]'),
    ).toHaveLength(2);
    expect(element.shadowRoot!.querySelector('[part="empty"]')).toBeNull();
    const before = calls.length;
    fail = false;
    element.shadowRoot!.querySelector('button')!.click();
    await vi.waitFor(() =>
      expect(element.shadowRoot!.querySelector('[part="error"]')).toBeNull(),
    );
    expect(calls.length).toBe(before + 1);
  });

  it('DATA-A03-F08 replace mode alerts on initial failure', async () => {
    const element = view();
    element.data = (() => Promise.reject(new Error('down'))) as never;
    await mount(element);
    await vi.waitFor(() =>
      expect(
        element
          .shadowRoot!.querySelector('[part="error"]')
          ?.getAttribute('role'),
      ).toBe('alert'),
    );
    expect(element.shadowRoot!.querySelector('[part="empty"]')).toBeNull();
  });
});

describe('WarDataView DATA-A03-F09 group headers', () => {
  it('DATA-A03-F09 renders counts under filters, toggles with aria and labels null keys', async () => {
    const element = view();
    const toggled: string[] = [];
    element.groupBy = 'kind';
    element.groupToggle = (detail) =>
      toggled.push(`${detail.key}:${detail.collapsed}`);
    element.groupHeaderTemplate = (ctx) => html`${ctx.label}/${ctx.count}`;
    element.data = [
      { id: 1, kind: 'a' },
      { id: 2, kind: 'a' },
      { id: 3, kind: null },
      { id: 4, kind: 'b' },
    ];
    await mount(element);
    const root = element.shadowRoot!;
    const heads = () =>
      [
        ...root.querySelectorAll(
          '[part="group-header"] :is(button, [role="button"])',
        ),
      ].map((b) => b.textContent.trim());
    expect(heads()).toEqual(['a/2', 'Ungrouped/1', 'b/1']);
    element.filter = (item) => item.kind !== 'b';
    await element.updateComplete;
    expect(heads()).toEqual(['a/2', 'Ungrouped/1']);
    const button = root.querySelector<HTMLElement>(
      '[part="group-header"] :is(button, [role="button"])',
    )!;
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(
      root.querySelector('[role="group"]')!.getAttribute('aria-labelledby'),
    ).toBe(button.id);
    button.click();
    await element.updateComplete;
    expect(toggled).toEqual(['a:true']);
    expect(
      root
        .querySelector('[part="group-header"] :is(button, [role="button"])')!
        .getAttribute('aria-expanded'),
    ).toBe('false');
    expect(root.querySelectorAll('[role="row"][data-key]')).toHaveLength(1);
    element.groupBy = undefined;
    await element.updateComplete;
    expect(root.querySelectorAll('[part="group-header"]')).toHaveLength(0);
  });
});

describe('WarDataView DATA-A03-F10 separators', () => {
  it('DATA-A03-F10 renders N-1 separators, skips null and never focuses them', async () => {
    const element = view();
    element.separatorTemplate = ({ prev, next, index }) =>
      prev.day === next.day ? null : html`day ${index}`;
    element.data = [
      { id: 1, day: 'a' },
      { id: 2, day: 'a' },
      { id: 3, day: 'b' },
    ];
    await mount(element);
    const root = element.shadowRoot!;
    const seps = root.querySelectorAll('[role="separator"]');
    expect(seps).toHaveLength(1);
    expect(seps[0]!.textContent.trim()).toBe('day 2');
    expect(seps[0]!.getAttribute('tabindex')).toBeNull();
    element.separatorTemplate = () => html`<hr />`;
    await element.updateComplete;
    expect(root.querySelectorAll('[role="separator"]')).toHaveLength(2);
    element.showSeparators = false;
    await element.updateComplete;
    expect(root.querySelectorAll('[role="separator"]')).toHaveLength(0);
    element.showSeparators = true;
    element.data = [{ id: 1, day: 'a' }];
    await element.updateComplete;
    expect(root.querySelectorAll('[role="separator"]')).toHaveLength(0);
  });
});

describe('WarDataView DATA-A03-F11 template selector', () => {
  it('DATA-A03-F11 selects by key, falls back, memoizes and re-renders one item', async () => {
    const element = view();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const calls: string[] = [];
    element.templates = {
      a: (item, _i, ctx) => html`A${String(item.id)}${ctx.templateKey}`,
      fb: (item) => html`F${String(item.id)}`,
    };
    element.fallbackTemplateKey = 'fb';
    element.templateSelector = (item, index, layout) => {
      calls.push(`${String(item.id)}:${index}:${layout}`);
      return item.type as string;
    };
    const rows = [
      { id: 1, type: 'a' },
      { id: 2, type: 'zzz' },
      { id: 3, type: undefined },
    ];
    element.data = rows;
    await mount(element);
    const text = () =>
      [...element.shadowRoot!.querySelectorAll('[role="row"][data-key]')].map(
        (row) => row.textContent.trim(),
      );
    expect(text()).toEqual(['A1a', 'F2', 'F3']);
    expect(calls).toEqual(['1:0:list', '2:1:list', '3:2:list']);
    expect(warn).toHaveBeenCalled();
    element.data = [{ id: 1, type: 'fb' }, rows[1]!, rows[2]!];
    await element.updateComplete;
    expect(text()).toEqual(['F1', 'F2', 'F3']);
    expect(calls.filter((c) => c.startsWith('2:'))).toHaveLength(1);
  });
});

describe('WarDataView DATA-A03-F12 item class and style', () => {
  it('DATA-A03-F12 merges class forms with state, re-runs on change and ignores bad styles', async () => {
    const element = view();
    element.itemClass = (item, ctx) =>
      item.id === 1
        ? 'x  y'
        : item.id === 2
          ? ['z']
          : item.id === 3
            ? { on: true, off: false }
            : ctx.index === 3
              ? undefined
              : '';
    element.itemStyle = (item) =>
      ({
        opacity: item.id === 1 ? 0.5 : 1,
        position: 'absolute',
        bad: { nested: true },
      }) as never;
    element.data = [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }];
    await mount(element);
    const rows = () =>
      element.shadowRoot!.querySelectorAll<HTMLElement>(
        '[role="row"][data-key]',
      );
    expect(rows()[0]!.className).toContain('x y');
    expect(rows()[1]!.className).toBe('z');
    expect(rows()[2]!.className).toBe('on');
    expect(rows()[3]!.getAttribute('class')).toBeNull();
    expect(rows()[0]!.style.opacity).toBe('0.5');
    expect(rows()[0]!.style.position).toBe('');
    element.selectedKeys = [2];
    await element.updateComplete;
    expect(rows()[1]!.className).toBe('z selected');
    element.itemClass = () => {
      throw new Error('nope');
    };
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    element.requestUpdate();
    await element.updateComplete;
    expect(rows()[1]!.className).toBe('selected');
  });
});

describe('WarDataView DATA-A03-F13 render hooks', () => {
  it('DATA-A03-F13 pairs rendered with removed, batches viewRendered and isolates errors', async () => {
    const element = view();
    const log: string[] = [];
    const active = new Set<unknown>();
    const error = vi
      .spyOn(console, 'error')
      .mockImplementation(() => undefined);
    element.itemRendered = ({ element: node, key }) => {
      expect(node.isConnected).toBe(true);
      active.add(key);
      log.push(`r${String(key)}`);
      if (key === 1) throw new Error('hook');
    };
    element.itemUpdated = ({ key }) => log.push(`u${String(key)}`);
    element.itemRemoved = ({ key }) => {
      active.delete(key);
      log.push(`x${String(key)}`);
    };
    element.viewRendered = (batch) => log.push(`v${batch.length}`);
    element.data = [{ id: 1 }, { id: 2 }];
    await mount(element);
    expect(log).toEqual(['r1', 'r2', 'v2']);
    expect(error).toHaveBeenCalled();
    element.data = [{ id: 2, n: 1 }, { id: 3 }];
    await element.updateComplete;
    expect(log.slice(3)).toEqual(['x1', 'u2', 'r3', 'v2']);
    expect([...active].sort()).toEqual([2, 3]);
    element.remove();
    expect(active.size).toBe(0);
  });
});

describe('WarDataView DATA-A03-F14 search highlighting', () => {
  it('DATA-A03-F14 highlightText folds diacritics, escapes regex and merges overlaps', () => {
    const element = view();
    const render = (text: string, query: string): string => {
      const host = document.createElement('div');
      render_(element.highlightText(text, query), host);
      return host.innerHTML.replace(/<!--.*?-->/g, '');
    };
    expect(render('Café con leche', 'cafe')).toBe(
      '<mark class="">Café</mark> con leche',
    );
    expect(render('a.b a+b', 'a.b')).toBe('<mark class="">a.b</mark> a+b');
    expect(render('abcdef', 'abc cde')).toBe('<mark class="">abcde</mark>f');
    expect(render('plain', '   ')).toBe('plain');
    expect(render('<b>x</b>', 'x')).toContain('&lt;b&gt;<mark');
    element.highlight = { caseSensitive: true, ignoreDiacritics: false };
    expect(render('Cafe cafe', 'cafe')).toBe('Cafe <mark class="">cafe</mark>');
  });

  it('DATA-A03-F14 marks mapped fields inside items and filters with diacritics ignored', async () => {
    const element = view();
    element.fieldMap = { title: 'title', description: 'description' };
    element.highlight = { fields: ['title'] };
    element.data = [
      { id: 1, title: 'Café', description: 'cafe' },
      { id: 2, title: 'Tea', description: 'x' },
    ];
    await mount(element);
    element.searchText = 'cafe';
    await element.updateComplete;
    const root = element.shadowRoot!;
    expect(root.querySelectorAll('[role="row"][data-key]')).toHaveLength(1);
    expect(root.querySelector('[part="title"] mark')!.textContent).toBe('Café');
    expect(root.querySelector('[part="description"] mark')).toBeNull();
  });
});

describe('WarDataView DATA-A03-F15 lazy images', () => {
  it('DATA-A03-F15 loads sources only when intersecting and reports imageLoad', async () => {
    const callbacks: ((entries: unknown[]) => void)[] = [];
    const observed: Element[] = [];
    const margins: string[] = [];
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(
          callback: (entries: unknown[]) => void,
          options: { rootMargin: string },
        ) {
          callbacks.push(callback);
          margins.push(options.rootMargin);
        }
        observe(target: Element) {
          observed.push(target);
        }
        unobserve() {}
        disconnect() {}
      },
    );
    try {
      const element = view();
      const loaded: string[] = [];
      element.mediaField = 'image';
      element.mediaRootMargin = '50px';
      element.imageLoad = ({ src }) => loaded.push(src);
      element.data = [
        { id: 1, image: 'a.png' },
        { id: 2, image: 'b.png' },
      ];
      await mount(element);
      const root = element.shadowRoot!;
      expect(margins).toEqual(['50px']);
      expect(root.querySelectorAll('.media img[src]')).toHaveLength(0);
      callbacks[0]!([{ isIntersecting: true, target: observed[0] }]);
      await element.updateComplete;
      const first = root.querySelector('.media img')!;
      expect(first.getAttribute('src')).toBe('a.png');
      expect(root.querySelectorAll('.media img[src]')).toHaveLength(1);
      first.dispatchEvent(new Event('load'));
      expect(loaded).toEqual(['a.png']);
      element.mediaLazy = false;
      await element.updateComplete;
      expect(root.querySelectorAll('.media img[src]')).toHaveLength(2);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe('WarDataView DATA-A03-F16 image placeholders and fallbacks', () => {
  it('DATA-A03-F16 reports each failure once, swaps to the fallback and never loops', async () => {
    const element = view();
    const errors: string[] = [];
    element.mediaField = 'image';
    element.mediaLazy = false;
    element.mediaFallbackSrc = 'fallback.png';
    element.mediaPlaceholderTemplate = () => html`wait`;
    element.mediaFallbackTemplate = () => html`AB`;
    element.imageError = ({ fallback }) => errors.push(String(fallback));
    element.data = [{ id: 1, image: 'bad.png' }];
    await mount(element);
    const box = element.shadowRoot!.querySelector<HTMLElement>('.media')!;
    const image = box.querySelector('img')!;
    expect(box.querySelector('[part="placeholder"]')).not.toBeNull();
    image.dispatchEvent(new Event('error'));
    expect(box.dataset.state).toBe('fallback');
    expect(image.getAttribute('src')).toBe('fallback.png');
    image.dispatchEvent(new Event('error'));
    expect(box.dataset.state).toBe('error');
    image.dispatchEvent(new Event('error'));
    expect(errors).toEqual(['false', 'true']);
    expect(image.getAttribute('src')).toBe('fallback.png');
  });
});

describe('WarDataView DATA-A03-F17 rich template context', () => {
  it('DATA-A03-F17 formats by locale, honours selectionMode, emits events and refocuses after remove', async () => {
    const element = view();
    element.locale = 'de-DE';
    const events: string[] = [];
    element.addEventListener('war-selection-change', (event) =>
      events.push(
        (event as CustomEvent<{ keys: unknown[] }>).detail.keys.join(','),
      ),
    );
    let context!: Parameters<NonNullable<WarDataView['itemTemplate']>>[2];
    element.itemTemplate = (item, _i, ctx) => {
      if (item.id === 1) context = ctx;
      return html`<button type="button">${String(item.id)}</button>`;
    };
    element.data = [{ id: 1 }, { id: 2 }, { id: 3 }];
    await mount(element);
    expect(context.format.number(1234.5)).toBe('1.234,5');
    expect(context.format.date('nope')).toBe('');
    expect(context.format.plural(1, { one: 'item', other: 'items' })).toBe(
      'item',
    );
    context.actions.select();
    expect(events).toEqual(['1']);
    element.selectionMode = 'none';
    context.actions.toggle();
    expect(events).toEqual(['1']);
    element.selectionMode = 'single';
    element.selectedKeys = [];
    element.selectItem(2);
    element.selectItem(3);
    expect(element.selectedKeys).toEqual([3]);
    element.shadowRoot!.querySelector<HTMLElement>('[data-key="2"]')!.focus();
    context.actions.remove();
    await vi.waitFor(() =>
      expect(element.shadowRoot!.querySelector('[data-key="1"]')).toBeNull(),
    );
    await vi.waitFor(() =>
      expect(element.shadowRoot!.activeElement?.getAttribute('data-key')).toBe(
        '2',
      ),
    );
  });
});

describe('WarDataView DATA-A03-F18 safe template output', () => {
  it('DATA-A03-F18 escapes by default and sanitizes opt-in html', async () => {
    const element = view();
    const payload =
      '<script>window.hacked=1</script><p onclick="x()">Hi <em>there</em></p><a href="javascript:alert(1)">l</a><img src="x" onerror="y()">';
    element.itemTemplate = (item, _i, ctx) =>
      item.id === 1
        ? (String(item.body) as unknown as WarDataViewTemplateResult)
        : ctx.html(item.body);
    element.data = [
      { id: 1, body: payload },
      { id: 2, body: payload },
    ];
    await mount(element);
    const rows = element.shadowRoot!.querySelectorAll('[role="row"][data-key]');
    expect(rows[0]!.querySelector('script')).toBeNull();
    expect(rows[0]!.textContent).toContain('<script>');
    const safe = rows[1]!;
    expect(safe.querySelector('script')).toBeNull();
    expect(safe.querySelector('[onclick]')).toBeNull();
    expect(safe.querySelector('[onerror]')).toBeNull();
    expect(safe.querySelector('a')!.hasAttribute('href')).toBe(false);
    expect(safe.querySelector('em')!.textContent).toBe('there');
    expect((window as unknown as { hacked?: number }).hacked).toBeUndefined();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    element.allowUnsafeHtml = true;
    element.requestUpdate();
    await element.updateComplete;
    expect(warn).toHaveBeenCalled();
  });
});

describe('WarDataView DATA-A03-F20 responsive templates', () => {
  it('DATA-A03-F20 switches by breakpoint with 8px hysteresis and reports the breakpoint', async () => {
    const element = view();
    let width = 500;
    element.getBoundingClientRect = () => ({ width }) as DOMRect;
    element.breakpoints = { 0: {}, 480: {} };
    element.responsiveTemplates = {
      '0': (_item, _i, ctx) => html`narrow ${ctx.breakpoint}`,
      '480': () => html`wide`,
    };
    const changes: unknown[] = [];
    element.addEventListener('war-breakpoint-change', (event) =>
      changes.push((event as CustomEvent<{ next: string }>).detail.next),
    );
    element.data = [{ id: 1 }];
    await mount(element);
    const text = () =>
      element
        .shadowRoot!.querySelector('[role="row"][data-key]')!
        .textContent.trim();
    expect(text()).toBe('wide');
    width = 475;
    element.updateBreakpoints();
    await element.updateComplete;
    expect(text()).toBe('wide');
    width = 460;
    element.updateBreakpoints();
    await element.updateComplete;
    expect(text()).toBe('narrow 0');
    width = 0;
    element.updateBreakpoints();
    expect(changes).toEqual(['480', '0']);
  });
});

describe('WarDataView DATA-A03-F19 virtualization', () => {
  it('DATA-A03-F19 bounds the DOM, sets aria position, scrolls to far items and reports size changes', async () => {
    const element = view();
    element.virtual = true;
    element.estimatedItemSize = 20;
    const sizes: unknown[] = [];
    element.itemSizeChange = (detail) => sizes.push(detail);
    element.data = Array.from({ length: 2000 }, (_, id) => ({ id }));
    await mount(element);
    const root = element.shadowRoot!;
    const rows = () =>
      root.querySelectorAll<HTMLElement>('[role="row"][data-key]');
    expect(rows().length).toBeGreaterThan(0);
    expect(rows().length).toBeLessThan(80);
    expect(rows()[0]!.getAttribute('aria-setsize')).toBe('2000');
    expect(rows()[0]!.getAttribute('aria-posinset')).toBe('1');
    element.scrollToItem(1500);
    await element.updateComplete;
    const keys = [...rows()].map((row) => Number(row.dataset.key));
    expect(keys).toContain(1500);
    expect(rows().length).toBeLessThan(80);
    const row = root.querySelector<HTMLElement>('[data-key="1500"]')!;
    row.getBoundingClientRect = () => ({ height: 60 }) as DOMRect;
    expect(element.measureItem(1500)).toBe(60);
    expect(sizes).toEqual([{ key: 1500, size: 60 }]);
    row.focus();
    row.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'End', bubbles: true }),
    );
    await element.updateComplete;
    await element.updateComplete;
    expect(root.activeElement?.getAttribute('data-key')).toBe('1999');
  });
});

describe('WarDataView DATA-A04-F01 single-field sort dropdown', () => {
  it('DATA-A04-F01 sorts stably, puts nulls last, fires once and announces', async () => {
    const element = view();
    const changes: { sort: unknown; previousSort: unknown; source: string }[] =
      [];
    element.sortOptions = [
      { field: 'n', label: 'Number' },
      { field: 'p', label: 'Price', defaultDirection: 'desc' },
    ];
    element.onSortChange = (detail) => changes.push(detail);
    element.data = [
      { id: 1, n: 2, p: 5 },
      { id: 2, n: null, p: 5 },
      { id: 3, n: 1, p: 9 },
      { id: 4, n: 2, p: 5 },
    ];
    await mount(element);
    const root = element.shadowRoot!;
    const order = () =>
      [...root.querySelectorAll('[role="row"][data-key]')].map((row) =>
        row.getAttribute('data-key'),
      );
    expect(
      root.querySelector('[part="sort-button"]')!.getAttribute('aria-haspopup'),
    ).toBe('listbox');
    root.querySelector<HTMLElement>('[part="sort-button"]')!.click();
    await element.updateComplete;
    const options = [
      ...root.querySelectorAll<HTMLElement>('[part="sort-option"]'),
    ];
    expect(options.map((o) => o.textContent.trim())).toEqual([
      'Unsorted',
      'Number',
      'Price',
    ]);
    options[1]!.click();
    await element.updateComplete;
    expect(order()).toEqual(['3', '1', '4', '2']);
    expect(changes).toHaveLength(1);
    expect(changes[0]!.source).toBe('user');
    expect(root.querySelector('[part="sort-button"]')!.textContent.trim()).toBe(
      'Sort: Number ↑',
    );
    root.querySelector<HTMLElement>('[part="sort-direction"]')!.click();
    await element.updateComplete;
    expect(order()).toEqual(['1', '4', '3', '2']);
    expect(
      root.querySelector('[part="sort-direction"]')!.getAttribute('aria-label'),
    ).toBe('Sort ascending');
    expect(root.querySelector('[aria-live]')!.textContent).toBe(
      'Sorted by Number, descending',
    );
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    element.setSort({ field: 'zzz', direction: 'asc' });
    expect(warn).toHaveBeenCalled();
    expect(element.getSort()).toEqual([{ field: 'n', direction: 'desc' }]);
    element.clearSort();
    await element.updateComplete;
    expect(order()).toEqual(['1', '2', '3', '4']);
    expect(changes).toHaveLength(3);
    expect(root.querySelector('[part="sort-button"]')!.textContent.trim()).toBe(
      'Sort: Unsorted',
    );
  });
});

describe('DATA-A04-F02 multi-field sort', () => {
  const rows = [
    { id: 1, w: 'b', s: 1 },
    { id: 2, w: 'a', s: 1 },
    { id: 3, w: 'a', s: 5 },
    { id: 4, w: 'b', s: 9 },
    { id: 5, w: 'a', s: 5 },
  ];
  async function make(): Promise<WarDataView> {
    const el = view();
    el.multiSort = true;
    el.maxSortLevels = 2;
    el.sortOptions = [
      { field: 'w', label: 'W' },
      { field: 's', label: 'S' },
      { field: 'id', label: 'Id' },
    ];
    el.data = rows;
    await mount(el);
    return el;
  }
  it('breaks ties by later levels and keeps source order for full ties', async () => {
    const el = await make();
    el.setSort([
      { field: 'w', direction: 'asc' },
      { field: 's', direction: 'desc' },
    ]);
    await el.updateComplete;
    expect(
      [...el.shadowRoot!.querySelectorAll('[role="row"][data-key]')].map((r) =>
        r.getAttribute('data-key'),
      ),
    ).toEqual(['3', '5', '2', '4', '1']);
  });
  it('enforces maxSortLevels, uniqueness and level moves', async () => {
    const el = await make();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const changes = vi.fn();
    el.onSortChange = changes;
    el.addSortLevel('w');
    el.addSortLevel('s');
    expect(changes).toHaveBeenCalledTimes(2);
    el.addSortLevel('id');
    expect(warn).toHaveBeenCalled();
    expect(el.getSort()).toHaveLength(2);
    el.moveSortLevel(0, 1);
    expect(el.getSort()[0]!.field).toBe('s');
    expect(changes).toHaveBeenCalledTimes(3);
    el.removeSortLevel(0);
    el.removeSortLevel(0);
    expect(el.getSort()).toEqual([]);
    warn.mockRestore();
  });
  it('drops extra levels when multiSort is off or the cap shrinks', async () => {
    const el = await make();
    el.setSort([
      { field: 'w', direction: 'asc' },
      { field: 's', direction: 'asc' },
    ]);
    el.multiSort = false;
    await el.updateComplete;
    expect(el.getSort()).toEqual([{ field: 'w', direction: 'asc' }]);
  });
  it('renders ordered levels with move buttons', async () => {
    const el = await make();
    el.setSort([
      { field: 'w', direction: 'asc' },
      { field: 's', direction: 'desc' },
    ]);
    const root = el.shadowRoot!;
    root.querySelector<HTMLElement>('[part="sort-button"]')!.click();
    await el.updateComplete;
    const levels = root.querySelectorAll('[part="sort-level"]');
    expect(levels).toHaveLength(2);
    expect(levels[1]!.getAttribute('aria-label')).toBe(
      'Sort level 2 of 2: S, descending',
    );
    root
      .querySelector<HTMLElement>('[part="sort-level-up"]:not([disabled])')!
      .click();
    await el.updateComplete;
    expect(el.getSort()[0]!.field).toBe('s');
    expect(
      root.querySelector('[part="sort-add-level"]')!.hasAttribute('disabled'),
    ).toBe(true);
  });
});

describe('WarDataView DATA-A04-F03 custom comparators', () => {
  const order = (root: ShadowRoot) =>
    [...root.querySelectorAll('[role="row"][data-key]')].map((row) =>
      row.getAttribute('data-key'),
    );
  const rank = ['Critical', 'High', 'Low'];
  it('DATA-A04-F03 sorts with a comparator, a named one and sortValue, reversing for desc', async () => {
    const element = view();
    const data = [
      { id: 1, p: 'Low', v: '1.10.0' },
      { id: 2, p: 'Critical', v: '1.9.2' },
      { id: 3, p: 'High', v: '1.2.0' },
    ];
    element.data = data;
    element.registerComparator(
      'priority',
      (a, b) => rank.indexOf(a as string) - rank.indexOf(b as string),
    );
    element.sortOptions = [{ field: 'p', comparator: 'priority' }];
    element.sortDescriptors = [{ field: 'p', direction: 'asc' }];
    await mount(element);
    expect(order(element.shadowRoot!)).toEqual(['2', '3', '1']);
    element.setSort({ field: 'p', direction: 'desc' });
    await element.updateComplete;
    expect(order(element.shadowRoot!)).toEqual(['1', '3', '2']);
    element.sortOptions = [
      {
        field: 'v',
        sortValue: (item) =>
          String(item.v)
            .split('.')
            .map((part) => part.padStart(3, '0'))
            .join('.'),
      },
    ];
    element.setSort({ field: 'v', direction: 'asc' }, 'api');
    await element.updateComplete;
    expect(order(element.shadowRoot!)).toEqual(['3', '2', '1']);
  });
  it('DATA-A04-F03 falls back when a comparator throws or returns NaN', async () => {
    const element = view();
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    element.data = [
      { id: 1, n: 2 },
      { id: 2, n: 1 },
    ];
    element.sortOptions = [
      {
        field: 'n',
        comparator: () => {
          throw new Error('boom');
        },
      },
    ];
    element.sortDescriptors = [{ field: 'n', direction: 'asc' }];
    await mount(element);
    expect(order(element.shadowRoot!)).toEqual(['2', '1']);
    expect(error).toHaveBeenCalled();
    element.sortOptions = [{ field: 'n', comparator: () => Number.NaN }];
    await element.updateComplete;
    element.setSort({ field: 'n', direction: 'desc' });
    await element.updateComplete;
    expect(order(element.shadowRoot!)).toEqual(['1', '2']);
    expect(warn).toHaveBeenCalled();
    error.mockRestore();
    warn.mockRestore();
  });
});

describe('WarDataView DATA-A04-F04 locale-aware collation', () => {
  const names = async (collation: WarDataViewCollation) => {
    const element = view();
    element.data = ['Zoe', 'Öberg', 'Oscar', 'file10', 'file2'].map(
      (name, id) => ({ id, name }),
    );
    element.fieldMap = { title: 'name' };
    element.sortOptions = [{ field: 'name' }];
    element.sortDescriptors = [{ field: 'name', direction: 'asc' }];
    element.collation = collation;
    await mount(element);
    return [
      ...element.shadowRoot!.querySelectorAll('[role="row"][data-key]'),
    ].map((row) => Number(row.getAttribute('data-key')));
  };
  it('DATA-A04-F04 orders by locale, numeric option and per-field override', async () => {
    // ids: 0 Zoe, 1 Öberg, 2 Oscar, 3 file10, 4 file2
    const sv = await names({ locale: 'sv' });
    expect(sv.indexOf(1)).toBeGreaterThan(sv.indexOf(0));
    const de = await names({ locale: 'de' });
    expect(de.indexOf(1)).toBeLessThan(de.indexOf(0));
    const numeric = await names({ locale: 'en', numeric: true });
    expect(numeric.indexOf(4)).toBeLessThan(numeric.indexOf(3));
    const plain = await names({ locale: 'en', numeric: false });
    expect(plain.indexOf(3)).toBeLessThan(plain.indexOf(4));
  });
  it('DATA-A04-F04 caches collators per option set', async () => {
    const element = view();
    element.sortOptions = [{ field: 'name', collation: { numeric: true } }];
    element.data = [
      { id: 1, name: 'a2' },
      { id: 2, name: 'a10' },
    ];
    element.sortDescriptors = [{ field: 'name', direction: 'asc' }];
    const spy = vi.spyOn(Intl, 'Collator');
    await mount(element);
    expect(spy.mock.calls.length).toBeLessThanOrEqual(1);
    spy.mockRestore();
  });
});

describe('WarDataView DATA-A04-F05..F07 search', () => {
  const rowKeys = (el: WarDataView) =>
    [...el.shadowRoot!.querySelectorAll('[role="row"][data-key]')].map((r) =>
      r.getAttribute('data-key'),
    );
  const type = async (el: WarDataView, value: string) => {
    const input = el.shadowRoot!.querySelector<HTMLInputElement>(
      '[part="search-input"]',
    )!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
    await el.updateComplete;
  };
  const make = async (setup?: (el: WarDataView) => void) => {
    const el = view();
    el.searchable = true;
    el.data = [
      { id: 1, name: 'Wireless Mouse', sku: '1042', tags: ['usb', 'large'] },
      { id: 2, name: 'Desk', sku: '2000', tags: ['wood'] },
      { id: 3, name: 'Café Cup', sku: '1042-b', tags: [] },
    ];
    setup?.(el);
    await mount(el);
    return el;
  };
  it('DATA-A04-F05 filters, counts, clears with Escape and reports the empty query', async () => {
    const changes: unknown[] = [];
    const el = await make((e) => {
      e.onSearchChange = (d) => changes.push(d);
    });
    await type(el, '  WIRELESS ');
    expect(rowKeys(el)).toEqual(['1']);
    expect(
      el.shadowRoot!.querySelector('[part="search-count"]')!.textContent.trim(),
    ).toBe('1 item');
    expect(changes).toHaveLength(1);
    el.shadowRoot!.querySelector('[part="search-input"]')!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape' }),
    );
    await el.updateComplete;
    expect(rowKeys(el)).toHaveLength(3);
    await type(el, 'café');
    expect(rowKeys(el)).toEqual(['3']);
    await type(el, 'zzz(');
    expect(
      el.shadowRoot!.querySelector('[part="empty"]')!.textContent,
    ).toContain('zzz(');
  });
  it('DATA-A04-F06 debounces, applies clear and Enter at once and honours min length', async () => {
    vi.useFakeTimers();
    const changes: unknown[] = [];
    const el = await make((e) => {
      e.searchDebounceMs = 300;
      e.searchMinLength = 3;
      e.onSearchChange = (d) => changes.push(d);
    });
    await type(el, 'd');
    await type(el, 'de');
    await type(el, 'des');
    expect(changes).toHaveLength(0);
    vi.advanceTimersByTime(300);
    await el.updateComplete;
    expect(changes).toHaveLength(1);
    expect(rowKeys(el)).toEqual(['2']);
    await type(el, 'wi');
    expect(
      el.shadowRoot!.querySelector('[part="search-hint"]')!.textContent,
    ).toContain('at least 3');
    el.flushSearch();
    await el.updateComplete;
    expect(rowKeys(el)).toHaveLength(3);
    await type(el, '');
    expect(changes).toHaveLength(3);
    vi.useRealTimers();
  });
  it('DATA-A04-F07 scopes to searchFields and an accessor', async () => {
    const scopes: unknown[] = [];
    const el = await make((e) => {
      e.searchScopeSelector = true;
      e.onSearchScopeChange = (d) => scopes.push(d);
      e.searchFields = [
        { field: 'sku', label: 'SKU' },
        { field: 'tags', accessor: (item) => item.tags },
      ];
    });
    await type(el, 'desk');
    expect(rowKeys(el)).toEqual([]);
    await type(el, 'wood');
    expect(rowKeys(el)).toEqual(['2']);
    el.setSearchScope('sku');
    await el.updateComplete;
    expect(rowKeys(el)).toEqual([]);
    expect(scopes).toHaveLength(1);
    el.searchFields = [{ field: 'name' }];
    await el.updateComplete;
    expect(el.searchScope).toBe('');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    el.searchFields = [];
    await el.updateComplete;
    expect(rowKeys(el)).toHaveLength(3);
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });
});

describe('WarDataView DATA-A04-F08 fuzzy matching', () => {
  const make = async () => {
    const el = view();
    el.searchable = true;
    el.data = [
      { id: 1, name: 'Desk lamp', description: 'headphones stand' },
      { id: 2, name: 'Headphones', description: 'audio' },
      { id: 3, name: '<b>Script</b>', description: 'x' },
    ];
    el.fieldMap = { title: 'name' };
    el.searchFields = [
      { field: 'name', weight: 3 },
      { field: 'description', weight: 1 },
    ];
    el.highlightMatches = true;
    await mount(el);
    return el;
  };
  const keys = (el: WarDataView) =>
    [...el.shadowRoot!.querySelectorAll('[role="row"][data-key]')].map((r) =>
      r.getAttribute('data-key'),
    );
  it('DATA-A04-F08 matches typos, ranks by weight, marks ranges and escapes data', async () => {
    const el = await make();
    el.setSearch('heaphones');
    await el.updateComplete;
    expect(keys(el)).toEqual([]);
    el.fuzzy = { enabled: true, maxDistance: 1 };
    await el.updateComplete;
    expect(keys(el)).toEqual(['2', '1']);
    expect(
      el.shadowRoot!.querySelector('[part="title"] mark')!.textContent,
    ).toBe('Headphones');
    expect(el.getMatchRanges(el.items[1]!, 'name')).toEqual([[0, 10]]);
    expect(el.shadowRoot!.querySelector('[part="sort-button"]')).toBeNull();
    el.fuzzy = { enabled: true, maxDistance: 0 };
    await el.updateComplete;
    expect(keys(el)).toEqual([]);
    el.setSearch('scrpt');
    el.fuzzy = { enabled: true };
    await el.updateComplete;
    expect(keys(el)).toEqual(['3']);
    expect(el.shadowRoot!.querySelector('[part="title"] b')).toBeNull();
  });
  it('DATA-A04-F08 uses exact prefix for very short queries', async () => {
    const el = await make();
    el.fuzzy = { enabled: true };
    el.setSearch('he');
    await el.updateComplete;
    expect(keys(el).sort()).toEqual(['1', '2']);
  });
});

describe('WarDataView DATA-A04-F09..F12 facets', () => {
  const rowKeys = (el: WarDataView) =>
    [...el.shadowRoot!.querySelectorAll('[role="row"][data-key]')].map((r) =>
      r.getAttribute('data-key'),
    );
  const data = [
    {
      id: 1,
      brand: 'Acme',
      price: 10,
      d: '2026-03-10T23:30:00Z',
      tags: ['vegan', 'quick'],
    },
    {
      id: 2,
      brand: 'Globex',
      price: 50,
      d: '2026-03-01',
      tags: ['quick', 'Quick'],
    },
    { id: 3, brand: 'Acme', price: 200, d: 'nope', tags: ['vegan'] },
    { id: 4, brand: null, price: 'x', d: '2026-02-01', tags: [] },
  ];
  const make = async (facets: WarDataView['facets']) => {
    const el = view();
    el.data = data;
    el.facets = facets;
    el.now = () => new Date('2026-03-11T12:00:00Z');
    await mount(el);
    return el;
  };
  const counts = (el: WarDataView) =>
    [...el.shadowRoot!.querySelectorAll('[part="facet-option"]')].map((o) =>
      o.textContent.replace(/\s+/g, ' ').trim(),
    );
  it('DATA-A04-F09 filters checkbox values with OR, shows disjunctive counts and keeps zero-count selections', async () => {
    const changes: unknown[] = [];
    const el = await make([
      { field: 'brand', type: 'checkbox', includeEmpty: true },
    ]);
    el.onFilterChange = (d) => changes.push(d);
    expect(counts(el)).toEqual(['Acme 2', '(Empty) 1', 'Globex 1']);
    el.setFacetValue('brand', ['Acme', 'Globex'], 'user');
    await el.updateComplete;
    expect(rowKeys(el)).toEqual(['1', '2', '3']);
    expect(counts(el)).toEqual(['Acme 2', '(Empty) 1', 'Globex 1']);
    expect(changes).toHaveLength(1);
    el.setFacetValue('brand', ['Acme']);
    el.setFacetValue('nope', ['x']);
    await el.updateComplete;
    expect(rowKeys(el)).toEqual(['1', '3']);
  });
  it('DATA-A04-F10 filters by range, excludes non-numeric and validates', async () => {
    const el = await make([
      { field: 'price', type: 'range', showHistogram: true, bucketCount: 4 },
    ]);
    expect(el.shadowRoot!.querySelectorAll('[part="facet-bar"]')).toHaveLength(
      4,
    );
    el.setFacetValue('price', { min: 20, max: 100 });
    await el.updateComplete;
    expect(rowKeys(el)).toEqual(['2']);
    const min = el.shadowRoot!.querySelector<HTMLInputElement>(
      '[part="facet-range-min"]',
    )!;
    min.value = '999';
    min.dispatchEvent(new Event('change'));
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('[part="facet-error"]')).not.toBeNull();
  });
  it('DATA-A04-F11 filters by preset in the time zone with an injected clock', async () => {
    const el = await make([
      { id: 'when', field: 'd', type: 'date', timeZone: 'Asia/Tokyo' },
    ]);
    el.setFacetValue('when', { preset: 'today' });
    await el.updateComplete;
    // 2026-03-10T23:30Z is already 03-11 in Tokyo.
    expect(rowKeys(el)).toEqual(['1']);
    el.setFacetValue('when', { from: '2026-03-01', to: '2026-03-31' });
    await el.updateComplete;
    expect(rowKeys(el)).toEqual(['1', '2']);
  });
  it('DATA-A04-F12 supports any/all tag matching and merges duplicate tags', async () => {
    const el = await make([
      {
        field: 'tags',
        type: 'tag',
        allowMatchModeToggle: true,
        caseInsensitiveTags: true,
      },
    ]);
    el.setFacetValue('tags', { values: ['vegan', 'quick'], mode: 'any' });
    await el.updateComplete;
    expect(rowKeys(el)).toEqual(['1', '2', '3']);
    el.setFacetValue('tags', { values: ['vegan', 'quick'], mode: 'all' });
    await el.updateComplete;
    expect(rowKeys(el)).toEqual(['1']);
  });
});

describe('WarDataView DATA-A04-F13 disjunctive counts', () => {
  it('DATA-A04-F13 keeps sibling counts for the same facet and narrows other facets', async () => {
    const el = view();
    el.data = [
      { id: 1, brand: 'A', color: 'small' },
      { id: 2, brand: 'B', color: 'small' },
      { id: 3, brand: 'B', color: 'large' },
    ];
    el.facets = [
      { field: 'brand', type: 'checkbox' },
      { field: 'color', type: 'checkbox' },
    ];
    el.facetState = { brand: ['A'] };
    await mount(el);
    const text = (id: string) =>
      [
        ...el.shadowRoot!.querySelectorAll(
          `[data-facet="${id}"] [part="facet-option"]`,
        ),
      ].map((o) => o.textContent.replace(/\s+/g, ' ').trim());
    expect(text('brand')).toEqual(['B 2', 'A 1']);
    expect(text('color')).toEqual(['small 1']);
    el.setFacetValue('color', ['large']);
    await el.updateComplete;
    expect(text('brand')).toEqual(['B 1', 'A 0']);
    expect(text('color')).toEqual(['small 1', 'large 0']);
  });
});

describe('WarDataView DATA-A04-F14..F16 chips, clear all and expressions', () => {
  const rowKeys = (el: WarDataView) =>
    [...el.shadowRoot!.querySelectorAll('[role="row"][data-key]')].map((r) =>
      r.getAttribute('data-key'),
    );
  const make = async () => {
    const el = view();
    el.data = [
      { id: 1, brand: 'A', price: 10, status: 'open', prio: 'high' },
      { id: 2, brand: 'B', price: 60, status: 'open', prio: 'low' },
      { id: 3, brand: 'A', price: 90, status: 'closed', prio: 'high' },
    ];
    el.facets = [
      { field: 'brand', type: 'checkbox' },
      { field: 'price', type: 'range' },
    ];
    el.showFilterChips = true;
    el.showClearAll = true;
    await mount(el);
    return el;
  };
  it('DATA-A04-F14 lists chips for every active filter and removes one', async () => {
    const el = await make();
    el.setSearch('1');
    el.setFacetValue('brand', ['A', 'B']);
    el.setFacetValue('price', { min: 5, max: 100 });
    await el.updateComplete;
    const labels = el.getActiveFilters().map((f) => f.label);
    expect(labels).toEqual(['Search: "1"', 'brand: A, B', 'price: 5–100']);
    el.shadowRoot!.querySelectorAll<HTMLElement>(
      '[part="chip-remove"]',
    )[2]!.click();
    await el.updateComplete;
    expect(el.getFilters().price).toBeUndefined();
    el.chipGrouping = 'value';
    expect(el.getActiveFilters().map((f) => f.id)).toContain('brand:A');
    el.removeFilter('brand:A');
    expect(el.getFilters().brand).toEqual(['B']);
  });
  it('DATA-A04-F15 clears all scopes at once and restores defaultFilters', async () => {
    const el = await make();
    const cleared: unknown[] = [];
    el.onClearAll = (d) => cleared.push(d);
    el.defaultFilters = { brand: ['A'] };
    el.setSearch('x');
    el.setFacetValue('brand', ['B']);
    el.clearAll();
    await el.updateComplete;
    expect(el.searchText).toBe('');
    expect(el.getFilters()).toEqual({ brand: ['A'] });
    expect(cleared).toHaveLength(1);
    vi.stubGlobal('confirm', () => false);
    el.confirmClearAll = true;
    el.clearAll();
    expect(el.getFilters()).toEqual({ brand: ['A'] });
    vi.unstubAllGlobals();
  });
  it('DATA-A04-F16 evaluates AND/OR/negated expressions, validates and combines with facets', async () => {
    const el = await make();
    const expr = {
      logic: 'or' as const,
      filters: [
        {
          logic: 'and' as const,
          filters: [
            { field: 'status', operator: 'eq', value: 'open' },
            { field: 'prio', operator: 'in', value: ['high'] },
          ],
        },
        { field: 'price', operator: 'between', value: [80, 100] },
      ],
    };
    expect(el.setFilterExpression(expr)).toEqual([]);
    await el.updateComplete;
    expect(rowKeys(el)).toEqual(['1', '3']);
    el.setFacetValue('brand', ['B']);
    await el.updateComplete;
    expect(rowKeys(el)).toEqual([]);
    el.expressionCombineMode = 'replace';
    await el.updateComplete;
    expect(rowKeys(el)).toEqual(['1', '3']);
    const bad = el.setFilterExpression({
      field: 'x',
      operator: 'nope',
      value: 1,
    });
    expect(bad[0]!.path).toBe('$.operator');
    expect(el.getFilterExpression()).toEqual(expr);
    el.registerOperator('odd', (v) => Number(v) % 2 === 1);
    el.setFilterExpression({
      field: 'id',
      operator: 'odd',
      value: null,
      negate: true,
    });
    await el.updateComplete;
    expect(rowKeys(el)).toEqual(['2']);
  });
});

describe('WarDataView DATA-A04-F17 query state and URL sync', () => {
  it('DATA-A04-F17 round-trips state through the URL and ignores tampered input', async () => {
    const el = view();
    el.data = [
      { id: 1, brand: 'A' },
      { id: 2, brand: 'B' },
    ];
    el.facets = [{ field: 'brand', type: 'checkbox' }];
    el.sortOptions = [{ field: 'brand' }];
    el.urlSync = { mode: 'replace', paramPrefix: 'q.' };
    await mount(el);
    el.setFacetValue('brand', ['B']);
    el.setSort({ field: 'brand', direction: 'desc' });
    await el.updateComplete;
    await Promise.resolve();
    expect(location.search).toContain('q.state=');
    const saved = el.getQueryState();
    const second = view();
    second.data = el.data;
    second.facets = el.facets;
    second.urlSync = { mode: 'replace', paramPrefix: 'q.' };
    await mount(second);
    expect(second.getQueryState()).toEqual(saved);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    history.replaceState(null, '', '?q.state=%7Bnot-json');
    const third = view();
    third.urlSync = { paramPrefix: 'q.' };
    await mount(third);
    expect(third.getQueryState().search).toBe('');
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
    history.replaceState(null, '', location.pathname);
  });
});

describe('WarDataView DATA-A04-F18 saved presets', () => {
  it('DATA-A04-F18 saves, applies, detects Modified, protects built-ins and reports adapter errors', async () => {
    const el = view();
    el.data = [
      { id: 1, brand: 'A' },
      { id: 2, brand: 'B' },
    ];
    el.facets = [{ field: 'brand', type: 'checkbox' }];
    el.presetStorage = memoryPresetStorage();
    el.presetScope = ['facets', 'search'];
    el.presets = [
      { id: 'only-b', name: 'Only B', state: { facets: { brand: ['B'] } } },
    ];
    el.defaultPresetId = 'only-b';
    await mount(el);
    await new Promise((r) => setTimeout(r, 0));
    await el.updateComplete;
    expect(el.getFilters()).toEqual({ brand: ['B'] });
    expect(el.presetModified).toBe(false);
    el.setSearch('x');
    expect(el.presetModified).toBe(true);
    const saved = await el.savePreset('Mine');
    expect(saved!.state.search).toBe('x');
    expect(await el.savePreset('Mine')).toBeNull();
    expect(await el.savePreset('Only B', true)).toBeNull();
    expect(await el.deletePreset('only-b')).toBe(false);
    el.setFacetValue('brand', null);
    el.setSearch('');
    el.applyPreset(saved!.id);
    expect(el.searchText).toBe('x');
    expect(await el.renamePreset(saved!.id, 'Renamed')).toBe(true);
    el.presetStorage = {
      list: () => Promise.resolve([]),
      save: () => Promise.reject(new Error('disk full')),
      remove: () => Promise.resolve(),
    };
    expect(await el.savePreset('Fails')).toBeNull();
    await el.updateComplete;
    expect(
      el.shadowRoot!.querySelector('[part="preset-error"]')!.textContent,
    ).toBe('disk full');
  });
});

describe('WarDataView DATA-A04-F19..F20 server delegation', () => {
  const tick = () => new Promise((r) => setTimeout(r, 5));
  it('DATA-A04-F19 sends the full query, applies no local processing and reports errors', async () => {
    const queries: Record<string, unknown>[] = [];
    let fail = false;
    const errors: unknown[] = [];
    const el = view();
    el.mode = 'server';
    el.searchable = true;
    el.facets = [{ field: 'brand', type: 'checkbox' }];
    el.serverCapabilities = { sort: false };
    el.onQueryError = (e) => errors.push(e);
    el.dataSource = {
      query: (query) => {
        queries.push({ ...query });
        if (fail) return Promise.reject(new Error('down'));
        return Promise.resolve({
          items: [
            { id: 2, brand: 'B' },
            { id: 1, brand: 'A' },
          ],
          total: 2,
        });
      },
    };
    el.sortOptions = [{ field: 'brand' }];
    el.keyField = 'id';
    await mount(el);
    await tick();
    await el.updateComplete;
    const keys = () =>
      [...el.shadowRoot!.querySelectorAll('[role="row"][data-key]')].map((r) =>
        r.getAttribute('data-key'),
      );
    expect(keys()).toEqual(['2', '1']);
    el.setSearch('zzz');
    el.setFacetValue('brand', ['A']);
    await tick();
    await el.updateComplete;
    expect(keys()).toEqual(['2', '1']);
    const last = queries.at(-1)!;
    expect(last.search).toBe('zzz');
    expect(last.facets).toEqual({ brand: ['A'] });
    expect(
      el
        .shadowRoot!.querySelector('[part="sort-button"]')!
        .hasAttribute('disabled'),
    ).toBe(true);
    fail = true;
    el.setSearch('boom');
    await tick();
    expect(errors).toHaveLength(1);
  });
  it('DATA-A04-F20 renders server facet counts and loads options lazily', async () => {
    const el = view();
    el.mode = 'server';
    el.requestFacetCounts = true;
    el.facets = [{ field: 'brand', type: 'checkbox' }];
    const queries: Record<string, unknown>[] = [];
    el.dataSource = {
      query: (query) => {
        queries.push({ ...query });
        return Promise.resolve({
          items: [{ id: 1, brand: 'A' }],
          facets: query.facetOptions
            ? { brand: { options: [{ value: 'Zed', count: 7 }] } }
            : { brand: { options: [{ value: 'A', count: 1200 }] } },
        });
      },
    };
    el.keyField = 'id';
    await mount(el);
    await tick();
    await el.updateComplete;
    const options = () =>
      [...el.shadowRoot!.querySelectorAll('[part="facet-option"]')].map((o) =>
        o.textContent.replace(/\s+/g, ' ').trim(),
      );
    expect(options()).toEqual(['A 1200']);
    expect(queries[0]!.facetCounts).toEqual(['brand']);
    await el.loadFacetOptions('brand', 'ze');
    await el.updateComplete;
    expect(options()).toEqual(['Zed 7']);
  });
});
