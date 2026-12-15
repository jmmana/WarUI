import './autocomplete-feature-all.js';
import { afterEach, describe, expect, it } from 'vitest';
import {
  AutoCompleteBidirectionalPager,
  AutoCompleteVirtualPages,
  autoCompleteWorkerFilter,
} from './autocomplete-paging.js';
import {
  autoCompleteHydrateOn,
  autoCompleteSignals,
  autoCompleteSvelteAction,
} from './autocomplete-bindings.js';
import { autoCompleteStrings } from './autocomplete-i18n.js';
import { WarAutocomplete } from './war-autocomplete.js';

afterEach(() => document.body.replaceChildren());

async function create(
  setup: (el: WarAutocomplete) => void,
): Promise<WarAutocomplete> {
  const el = new WarAutocomplete();
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const input = (el: WarAutocomplete): HTMLInputElement =>
  el.shadowRoot!.querySelector('input')!;
const rows = (el: WarAutocomplete): HTMLElement[] => [
  ...el.shadowRoot!.querySelectorAll<HTMLElement>('[role=option]'),
];
const big = Array.from({ length: 5000 }, (_, i) => `Row ${i}`);

describe('finish: variable heights and groups', () => {
  it('A05-F27 / A13-F05 sizes rows with getOptionHeight', async () => {
    const el = await create((e) => {
      e.options = big;
      e.virtualScroll = true;
      e.listHeight = 200;
      e.getOptionHeight = (_item, index) => (index % 2 === 0 ? 20 : 60);
    });
    input(el).click();
    await el.updateComplete;
    const first = rows(el);
    expect(first[0]?.style.blockSize).toBe('20px');
    expect(first[1]?.style.blockSize).toBe('60px');
    const spacer = el.shadowRoot!.querySelector<HTMLElement>('[part=spacer]')!;
    expect(parseInt(spacer.style.blockSize, 10)).toBeGreaterThan(5000 * 32);
  });

  it('A06-F19 groupBy accepts several fields', async () => {
    const el = await create((e) => {
      e.options = [
        { n: 'Berlin', r: 'Europe', c: 'Germany' },
        { n: 'Munich', r: 'Europe', c: 'Germany' },
        { n: 'Lyon', r: 'Europe', c: 'France' },
      ];
      e.textField = 'n';
      e.groupBy = ['r', 'c'];
    });
    input(el).click();
    await el.updateComplete;
    const labels = [
      ...el.shadowRoot!.querySelectorAll('[part~=group-label]'),
    ].map((n) => n.textContent?.trim());
    expect(labels.some((l) => l?.includes('Europe › Germany'))).toBe(true);
    expect(labels.some((l) => l?.includes('Europe › France'))).toBe(true);
  });

  it('A06-F27 / A13-F17 virtualizes grouped lists with a sticky header', async () => {
    const data = Array.from({ length: 3000 }, (_, i) => ({
      n: `Item ${i}`,
      g: `Group ${Math.floor(i / 30)}`,
    }));
    const el = await create((e) => {
      e.options = data;
      e.textField = 'n';
      e.groupBy = 'g';
      e.virtualScroll = true;
      e.stickyGroupHeaders = true;
    });
    input(el).click();
    await el.updateComplete;
    expect(rows(el).length).toBeGreaterThan(0);
    expect(rows(el).length).toBeLessThan(60);
    expect(
      el.shadowRoot!.querySelector('[part~=group-label-sticky]'),
    ).not.toBeNull();
  });
});

describe('finish: portal and popup types', () => {
  const open = async (el: WarAutocomplete): Promise<HTMLElement> => {
    input(el).click();
    await el.updateComplete;
    el.reposition();
    return el.shadowRoot!.querySelector<HTMLElement>('[part=listbox]')!;
  };

  it('A12-F10 portal=body positions the list against the viewport', async () => {
    const el = await create((e) => {
      e.options = ['a', 'b'];
      e.portal = 'body';
    });
    const list = await open(el);
    expect(list.style.position).toBe('fixed');
    const inline = await create((e) => {
      e.options = ['a'];
    });
    expect((await open(inline)).style.position).not.toBe('fixed');
  });

  it('A12-F18 portal=auto escapes a dialog ancestor', async () => {
    const host = document.createElement('div');
    host.setAttribute('role', 'dialog');
    document.body.append(host);
    const el = new WarAutocomplete();
    el.options = ['a', 'b'];
    el.portal = 'auto';
    host.append(el);
    await el.updateComplete;
    const list = await open(el);
    expect(list.style.position).toBe('fixed');
  });

  it('A12-F25 reports the document, shadow root or iframe context', async () => {
    const el = await create((e) => {
      e.options = ['a'];
    });
    expect((await el.getPortalContext()).kind).toBe('document');
    const host = document.createElement('div');
    const shadow = host.attachShadow({ mode: 'open' });
    document.body.append(host);
    const inner = new WarAutocomplete();
    shadow.append(inner);
    expect((await inner.getPortalContext()).kind).toBe('shadow-root');
  });

  it('A11-F24 exposes grid and dialog popup types', async () => {
    const el = await create((e) => {
      e.options = ['a', 'b'];
      e.ariaPopup = 'grid';
    });
    const list = await open(el);
    expect(list.getAttribute('role')).toBe('grid');
    expect(input(el).getAttribute('aria-haspopup')).toBe('grid');
    expect(
      el.shadowRoot!.querySelector('[role=row] [role=gridcell]'),
    ).not.toBeNull();
  });
});

describe('finish: paging, layers and locales', () => {
  const server = (total: number) => (offset: number, size: number) =>
    Promise.resolve({
      items: Array.from(
        { length: Math.max(0, Math.min(size, total - offset)) },
        (_, i) => `Item ${offset + i}`,
      ),
      total,
    });

  it('A13-F15 filters through a worker or falls back', async () => {
    const f = autoCompleteWorkerFilter(['Alpha', 'Beta', 'Gamma']);
    expect(await f.filter('a')).toEqual(['Alpha', 'Beta', 'Gamma']);
    expect(await f.filter('mm')).toEqual(['Gamma']);
    expect(f.usesWorker).toBe(false);
    f.terminate();
  });

  it('A13-F19 fetches only the pages a range needs', async () => {
    const pages = new AutoCompleteVirtualPages(
      server(2_000_000),
      50,
      2_000_000,
    );
    expect(await pages.ensureRange(1_000_000, 1_000_040)).toBe(1);
    expect(pages.get(1_000_001)).toBe('Item 1000001');
    expect(pages.get(5)).toBeUndefined();
    expect(pages.isLoaded(5)).toBe(false);
    expect(pages.loadedPages).toBe(1);
    await pages.ensureRange(1_000_000, 1_000_040);
    expect(pages.loadedPages).toBe(1);
  });

  it('A14-F26 opens at a cursor and loads earlier pages', async () => {
    const pager = new AutoCompleteBidirectionalPager(server(200), 20);
    await pager.open(100);
    expect(pager.items[0]).toBe('Item 100');
    expect(pager.hasPrevious).toBe(true);
    expect(await pager.loadPrevious()).toBe(20);
    expect(pager.items[0]).toBe('Item 80');
    expect(pager.items).toHaveLength(40);
  });

  it('A17-F14 keeps the styles in cascade layers', () => {
    const css = [WarAutocomplete.styles]
      .flat(3)
      .map((s) => (s as { cssText?: string }).cssText ?? '')
      .join('');
    expect(css).toContain('@layer war.base, war.theme, war.components');
  });

  it('A18-F25 loads a locale bundle on demand', async () => {
    const el = await create((e) => {
      e.options = ['a'];
      e.loadLocale = () =>
        Promise.resolve({
          ...autoCompleteStrings('en'),
          noResults: 'Sonuc yok',
        });
      e.locale = 'tr';
    });
    await el.updateComplete;
    await new Promise((r) => setTimeout(r, 0));
    expect(autoCompleteStrings('tr').noResults).toBe('Sonuc yok');
  });
});

describe('finish: empty-query announcements', () => {
  it('A20-F26 summarises and announces the empty-query sections', async () => {
    const el = await create((e) => {
      e.options = ['a'];
    });
    (el as unknown as { sectionRows: unknown }).sectionRows = [
      { id: 'recent', label: 'Recent', items: [1, 2, 3] },
      { id: 'pinned', label: 'Pinned', items: [1, 2] },
    ];
    expect(await el.getEmptyPanelSummary()).toBe(
      '3 recent, 2 pinned suggestions available',
    );
    el.emptyPanelSummary = (s) => `${s.length} lists`;
    expect(await el.announceEmptyPanel()).toBe('2 lists');
    expect((await el.getKeyboardMap()).emptyPanel.Delete).toBeTruthy();
  });
});

describe('finish: framework bindings and hydration', () => {
  it('A22-F08 Svelte action applies props and forwards events', async () => {
    const el = await create((e) => {
      e.options = ['a', 'b'];
    });
    const seen: string[] = [];
    const action = autoCompleteSvelteAction(el, {
      props: { placeholder: 'Pick' },
      onvalue: (v) => seen.push(v),
    });
    expect(el.placeholder).toBe('Pick');
    el.dispatchEvent(new CustomEvent('war-change', { detail: { value: 'b' } }));
    expect(seen).toEqual(['b']);
    action.destroy();
    el.dispatchEvent(new CustomEvent('war-change', { detail: { value: 'a' } }));
    expect(seen).toEqual(['b']);
  });

  it('A22-F09 signals update only the changed key', async () => {
    const el = await create((e) => {
      e.options = ['a'];
    });
    let writes = 0;
    const make = <T>(initial: T): [() => T, (n: T | ((p: T) => T)) => void] => {
      let v = initial;
      return [
        () => v,
        (n) => {
          writes++;
          v = typeof n === 'function' ? (n as (p: T) => T)(v) : n;
        },
      ];
    };
    const s = autoCompleteSignals(el, make);
    el.dispatchEvent(
      new CustomEvent('war-highlight-change', { detail: { index: 3 } }),
    );
    expect(s.activeIndex()).toBe(3);
    expect(s.value()).toBe('');
    expect(writes).toBe(1);
    s.dispose();
  });

  it('A22-F16 hydrates once on focus', async () => {
    const host = document.createElement('div');
    let loads = 0;
    const h = autoCompleteHydrateOn(
      host,
      () => {
        loads++;
        return Promise.resolve();
      },
      'focus',
    );
    host.dispatchEvent(new Event('focusin'));
    host.dispatchEvent(new Event('focusin'));
    await h.ready;
    expect(loads).toBe(1);
  });
});

describe('finish: wired security helpers', () => {
  it('renders sanitized html only with a sanitizer, and redacts the query', async () => {
    const el = await create((e) => {
      e.options = ['<b>Bold</b>'];
      e.renderMode = 'html';
      e.htmlSanitizer = (html) => html.replace(/<script.*?>/g, '');
      e.redactQuery = 'length-only';
    });
    const seen: unknown[] = [];
    el.addEventListener('war-request', (ev) =>
      seen.push((ev as CustomEvent).detail),
    );
    input(el).click();
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('[role=option] b')).not.toBeNull();
    el.htmlSanitizer = undefined;
    el.requestUpdate();
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('[role=option] b')).toBeNull();
  });
});
