import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarPopover } from './war-popover.js';

const original = { ...WarPopover.features };
type Name = 'items' | 'picker' | 'footer';

/** Gives a feature a fresh, not yet loaded entry with a controlled load. */
function stubLoad(name: Name, load: () => Promise<object>) {
  WarPopover.features[name] = { ...original[name], load };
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

describe('war-popover without the picker chunk', () => {
  it('shows a native input that keeps the value', async () => {
    stubLoad('picker', offline);
    const element = mount({ picker: 'date' });
    await vi.waitFor(() =>
      expect(findAll(element, 'input[type="date"]')).toHaveLength(1),
    );
    const input = findAll(element, 'input')[0] as HTMLInputElement;
    input.value = '2026-05-04';
    input.dispatchEvent(new Event('change'));
    expect(element.value).toBe('2026-05-04');
  });
});

describe('war-popover without the footer chunk', () => {
  it('shows no stand-in while the load is pending', async () => {
    stubLoad('footer', () => new Promise(() => {}));
    const element = mount({ variant: 'confirm' });
    await settle();
    expect(labels(element)).not.toContain('Confirm');
  });

  it('shows working confirm and action buttons', async () => {
    stubLoad('footer', offline);
    const run = vi.fn();
    const element = mount({
      variant: 'confirm',
      actions: [{ id: 'x', label: 'Export', run, keepOpen: true }],
    });
    const confirmed = vi.fn();
    element.addEventListener('war-confirm', confirmed);
    await vi.waitFor(() => expect(labels(element)).toContain('Confirm'));
    press(element, 'Export');
    await vi.waitFor(() => expect(run).toHaveBeenCalled());
    press(element, 'Confirm');
    expect(confirmed).toHaveBeenCalled();
  });

  it('shows the tour buttons', async () => {
    stubLoad('footer', offline);
    const element = mount({ steps: [{ content: 'One' }, { content: 'Two' }] });
    await vi.waitFor(() => expect(labels(element)).toContain('Next'));
    press(element, 'Next');
    await element.updateComplete;
    expect(labels(element)).toContain('Done');
  });
});
