import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarMegaMenu } from './war-mega-menu.js';

const original = { ...WarMegaMenu.features };
type Name = 'panel' | 'mobile' | 'bottom';

/** Gives a feature a fresh, not yet loaded entry with a controlled load. */
function stubLoad(name: Name, load: () => Promise<object>) {
  WarMegaMenu.features[name] = { ...original[name], load } as never;
}

const offline = () => Promise.reject(new Error('offline'));
const settle = () => new Promise((done) => setTimeout(done, 10));
const items = [
  {
    id: 'shop',
    label: 'Shop',
    sections: [{ links: [{ label: 'All shoes', href: '#all' }] }],
  },
];

async function mount(props: Partial<WarMegaMenu>) {
  const element = Object.assign(new WarMegaMenu(), { items }, props);
  document.body.append(element);
  await settle();
  return element;
}

const find = (element: WarMegaMenu, selector: string) =>
  element.shadowRoot!.querySelector<HTMLElement>(selector);

/** Collapses the menu to its mobile layout and opens it. */
async function openMobile(element: WarMegaMenu) {
  element.collapseBelow = 100000;
  await vi.waitFor(() => expect(find(element, '.burger')).not.toBeNull());
  find(element, '.burger')!.click();
}

afterEach(() => {
  document.body.replaceChildren();
  Object.assign(WarMegaMenu.features, original);
});

describe('war-mega-menu without a chunk', () => {
  it('shows plain links on mobile after the mobile chunk fails', async () => {
    stubLoad('mobile', offline);
    const element = await mount({});
    await openMobile(element);
    await vi.waitFor(() =>
      expect(find(element, '[part="plain"] a[href="#all"]')).not.toBeNull(),
    );
  });

  it('shows no plain list while the mobile chunk is pending', async () => {
    let resolve!: (module: object) => void;
    stubLoad('mobile', () => new Promise((done) => (resolve = done)));
    const element = await mount({});
    await openMobile(element);
    await settle();
    expect(find(element, '[part="plain"]')).toBeNull();
    resolve(await original.mobile.load());
    await vi.waitFor(() =>
      expect(find(element, '[part="drawer"]')).not.toBeNull(),
    );
    expect(find(element, '[part="plain"]')).toBeNull();
  });

  it('shows plain links after the bottom bar chunk fails', async () => {
    stubLoad('bottom', offline);
    const element = await mount({ mobileMode: 'bottom' });
    element.collapseBelow = 100000;
    await vi.waitFor(() =>
      expect(find(element, '[part="plain"] a[href="#all"]')).not.toBeNull(),
    );
  });

  it('keeps search and panel links without the panel chunk', async () => {
    stubLoad('panel', offline);
    const element = await mount({ searchable: true });
    await vi.waitFor(() =>
      expect(find(element, 'input[type="search"]')).not.toBeNull(),
    );
    const input = find(element, 'input[type="search"]') as HTMLInputElement;
    input.value = 'shoes';
    input.dispatchEvent(new Event('input'));
    await vi.waitFor(() =>
      expect(find(element, '.panel a[href="#all"]')).not.toBeNull(),
    );
    element.setSearch('');
    element.open('shop');
    await vi.waitFor(() =>
      expect(find(element, '#panel-shop a[href="#all"]')).not.toBeNull(),
    );
  });
});
