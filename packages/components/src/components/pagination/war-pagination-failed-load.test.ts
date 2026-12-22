import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarPagination } from './war-pagination.js';

const original = { ...WarPagination.features };
type Name = 'size' | 'jumper' | 'more';

/** Gives a feature a fresh, not yet loaded entry with a controlled load. */
function stubLoad(name: Name, load: () => Promise<object>) {
  WarPagination.features[name] = { ...original[name], load } as never;
}

const offline = () => Promise.reject(new Error('offline'));

async function mount(props: Partial<WarPagination>) {
  const element = Object.assign(new WarPagination(), { totalItems: 90 }, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}

const find = (element: WarPagination, selector: string) =>
  element.shadowRoot!.querySelector<HTMLElement>(selector);

afterEach(() => document.body.replaceChildren());

describe.each([
  ['size', { showPageSizeSelector: true }, '[part="size"]'],
  ['jumper', { showQuickJumper: true }, '[part="jumper"]'],
  ['more', { variant: 'load-more' as const }, '[part="more"]'],
] as const)('war-pagination with the %s chunk', (name, props, part) => {
  it('shows nothing extra while the load is pending', async () => {
    let resolve!: (module: object) => void;
    stubLoad(name, () => new Promise((done) => (resolve = done)));
    const element = Object.assign(new WarPagination(), props);
    document.body.append(element);
    await Promise.resolve();
    await new Promise((done) => setTimeout(done, 10));
    expect(find(element, '[part="error"]')).toBeNull();
    resolve(await original[name].load());
    await element.updateComplete;
    expect(find(element, part)).not.toBeNull();
    expect(find(element, '[part="error"]')).toBeNull();
  });

  it('shows Retry after each failure and loads on the next one', async () => {
    const load = vi.fn<() => Promise<object>>(offline);
    stubLoad(name, load);
    const element = await mount(props);
    const retry = () => find(element, '[part="error"] button');
    await vi.waitFor(() => expect(retry()).not.toBeNull());
    retry()!.click();
    await vi.waitFor(() => expect(load).toHaveBeenCalledTimes(2));
    await vi.waitFor(() => expect(retry()).not.toBeNull());
    await new Promise((done) => setTimeout(done, 10));
    expect(load).toHaveBeenCalledTimes(2);
    load.mockImplementation(original[name].load);
    retry()!.click();
    await vi.waitFor(() => expect(find(element, part)).not.toBeNull());
    expect(find(element, '[part="error"]')).toBeNull();
  });
});
