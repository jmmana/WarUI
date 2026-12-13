import { afterEach, describe, expect, it } from 'vitest';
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
    expect(el.shadowRoot!.querySelector('[part~=group-label-sticky]')).not.toBeNull();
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
    expect(el.getPortalContext().kind).toBe('document');
    const host = document.createElement('div');
    const shadow = host.attachShadow({ mode: 'open' });
    document.body.append(host);
    const inner = new WarAutocomplete();
    shadow.append(inner);
    expect(inner.getPortalContext().kind).toBe('shadow-root');
  });

  it('A11-F24 exposes grid and dialog popup types', async () => {
    const el = await create((e) => {
      e.options = ['a', 'b'];
      e.popupType = 'grid';
    });
    const list = await open(el);
    expect(list.getAttribute('role')).toBe('grid');
    expect(input(el).getAttribute('aria-haspopup')).toBe('grid');
    expect(el.shadowRoot!.querySelector('[role=row] [role=gridcell]')).not.toBeNull();
  });
});
