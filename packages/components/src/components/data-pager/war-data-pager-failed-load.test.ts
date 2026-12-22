import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarDataPager } from './war-data-pager.js';

const original = { ...WarDataPager.features };

/** Gives a feature a fresh, not yet loaded entry with a controlled load. */
function stubLoad(name: 'jumper' | 'variants', load: () => Promise<object>) {
  WarDataPager.features[name] = { ...original[name], load } as never;
}

const offline = () => Promise.reject(new Error('offline'));

function mount(attributes: string) {
  document.body.innerHTML = `<war-data-pager total="90" page-size="10" ${attributes}></war-data-pager>`;
  return document.body.querySelector<WarDataPager>('war-data-pager')!;
}

const find = (element: WarDataPager, selector: string) =>
  element.shadowRoot!.querySelector<HTMLElement>(selector);

const settle = () => new Promise((done) => setTimeout(done, 10));

afterEach(() => document.body.replaceChildren());

describe('war-data-pager without the jumper chunk', () => {
  it('shows no stand-in while the load is pending', async () => {
    let resolve!: (module: object) => void;
    stubLoad('jumper', () => new Promise((done) => (resolve = done)));
    const element = mount('jumper');
    await settle();
    expect(find(element, '[part="jump-input"]')).toBeNull();
    resolve(await original.jumper.load());
    await element.updateComplete;
    expect(find(element, '[part="jump-go"]')).not.toBeNull();
  });

  it('shows a number input that jumps to the page', async () => {
    stubLoad('jumper', offline);
    const element = mount('jumper');
    await vi.waitFor(() =>
      expect(find(element, '[part="jump-input"]')).not.toBeNull(),
    );
    const changed = vi.fn();
    element.addEventListener('war-page-change', changed);
    const input = find(element, '[part="jump-input"]') as HTMLInputElement;
    input.value = '4';
    input.dispatchEvent(new Event('change'));
    await element.updateComplete;
    expect(changed).toHaveBeenCalled();
  });
});

describe('war-data-pager without the variants chunk', () => {
  it('draws nothing extra while the load is pending', async () => {
    stubLoad('variants', () => new Promise(() => {}));
    const element = mount('variant="loadMore"');
    await settle();
    expect(find(element, '[part="next"]')).toBeNull();
  });

  it.each(['simple', 'select', 'loadMore', 'infinite'])(
    'falls back to the default nav for %s',
    async (variant) => {
      stubLoad('variants', offline);
      const element = mount(`variant="${variant}"`);
      await vi.waitFor(() =>
        expect(find(element, '[part="next"]')).not.toBeNull(),
      );
    },
  );
});
