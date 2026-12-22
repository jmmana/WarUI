import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarImageComparer } from './war-image-comparer.js';

const original = { ...WarImageComparer.features };

/** Gives the panels feature a fresh entry with a controlled load. */
function stubLoad(load: () => Promise<object>) {
  WarImageComparer.features.panels = { ...original.panels, load } as never;
}

const offline = () => Promise.reject(new Error('offline'));
const settle = () => new Promise((done) => setTimeout(done, 10));
const pairs = [
  { name: 'One', before: 'data:,', after: 'data:,' },
  { name: 'Two', before: 'data:,', after: 'data:,' },
];

function mount() {
  const element = Object.assign(new WarImageComparer(), {
    pairs,
    review: true,
    thumbnails: true,
  });
  document.body.append(element);
  return element;
}

const find = (element: WarImageComparer, selector: string) =>
  element.shadowRoot!.querySelector<HTMLElement>(selector);

afterEach(() => document.body.replaceChildren());

describe('war-image-comparer without the panels chunk', () => {
  it('shows no stand-in while the load is pending, then the panels', async () => {
    let resolve!: (module: object) => void;
    stubLoad(() => new Promise((done) => (resolve = done)));
    const element = mount();
    await settle();
    expect(find(element, '[part="review"]')).toBeNull();
    resolve(await original.panels.load());
    await vi.waitFor(() =>
      expect(find(element, 'div[part="thumbs"]')).not.toBeNull(),
    );
    expect(find(element, 'select[part="thumbs"]')).toBeNull();
  });

  it('shows plain review buttons and a pair picker', async () => {
    stubLoad(offline);
    const element = mount();
    await vi.waitFor(() =>
      expect(find(element, 'select[part="thumbs"]')).not.toBeNull(),
    );
    const decided = vi.spyOn(element as never, 'decide');
    find(element, '[part="review"] button')!.click();
    expect(decided).toHaveBeenCalledWith('approved');
    const select = find(element, 'select[part="thumbs"]') as HTMLSelectElement;
    select.value = '1';
    select.dispatchEvent(new Event('change'));
    expect(element.index).toBe(1);
  });
});
