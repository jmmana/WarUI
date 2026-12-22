import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarPopover } from './war-popover.js';

const original = { ...WarPopover.features };
type Name = 'items' | 'picker' | 'footer';

/** Gives a feature a fresh, not yet loaded entry with a controlled load. */
function stubLoad(name: Name, load: () => Promise<object>) {
  WarPopover.features[name] = { ...original[name], load } as never;
}

const offline = () => Promise.reject(new Error('offline'));
const settle = () => new Promise((done) => setTimeout(done, 10));

function mount(props: Partial<WarPopover>) {
  const element = Object.assign(new WarPopover(), { trigger: 'manual' }, props);
  document.body.append(element);
  element.open = true;
  return element;
}

const findAll = (element: WarPopover, selector: string) => [
  ...element.shadowRoot!.querySelectorAll<HTMLElement>(selector),
];
const labels = (element: WarPopover) =>
  findAll(element, 'button').map((button) => button.textContent.trim());
const press = (element: WarPopover, label: string) =>
  findAll(element, 'button')
    .find((button) => button.textContent.trim() === label)!
    .click();

afterEach(() => document.body.replaceChildren());

describe('war-popover without the items chunk', () => {
  const items = [{ id: 'a', label: 'Apple' }];

  it('shows no stand-in while the load is pending, then the items', async () => {
    let resolve!: (module: object) => void;
    stubLoad('items', () => new Promise((done) => (resolve = done)));
    const element = mount({ items });
    await settle();
    expect(labels(element)).not.toContain('Apple');
    resolve(await original.items.load());
    await element.updateComplete;
    expect(findAll(element, '[part="item"]')).toHaveLength(1);
  });

  it('shows plain item buttons that select', async () => {
    stubLoad('items', offline);
    const element = mount({ items });
    const selected = vi.fn();
    element.addEventListener('war-select', selected);
    await vi.waitFor(() => expect(labels(element)).toContain('Apple'));
    press(element, 'Apple');
    expect(element.value).toBe('a');
    expect(selected).toHaveBeenCalled();
  });
});

describe.each([
  ['picker', { picker: 'date' as const }, 'input[type="date"]'],
  ['footer', { variant: 'confirm' as const }, '[data-confirm]'],
] as const)('war-popover without the %s chunk', (name, props, part) => {
  const retry = (element: WarPopover) =>
    findAll(element, '[part="error"] button')[0];

  it('shows no notice while the load is pending', async () => {
    stubLoad(name, () => new Promise(() => {}));
    const element = mount(props);
    await settle();
    expect(retry(element)).toBeUndefined();
  });

  it('shows Retry after each failure and loads on the next one', async () => {
    const load = vi.fn<() => Promise<object>>(offline);
    stubLoad(name, load);
    const element = mount(props);
    await vi.waitFor(() => expect(retry(element)).toBeDefined());
    retry(element)!.click();
    await vi.waitFor(() => expect(load).toHaveBeenCalledTimes(2));
    await vi.waitFor(() => expect(retry(element)).toBeDefined());
    load.mockImplementation(original[name].load);
    retry(element)!.click();
    await vi.waitFor(() => expect(findAll(element, part)).toHaveLength(1));
    expect(retry(element)).toBeUndefined();
  });
});
