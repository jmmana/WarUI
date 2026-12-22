import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarSparkline } from './war-sparkline.js';

const original = { ...WarSparkline.features };
type Name = 'shapes' | 'table' | 'worker';

/** Gives a feature a fresh, not yet loaded entry with a controlled load. */
function stubLoad(name: Name, load: () => Promise<object>) {
  WarSparkline.features[name] = { ...original[name], load } as never;
}

const offline = () => Promise.reject(new Error('offline'));
const settle = () => new Promise((done) => setTimeout(done, 10));

function mount(props: Partial<WarSparkline>) {
  const element = Object.assign(
    new WarSparkline(),
    { values: [1, 5, 3, 8] },
    props,
  );
  document.body.append(element);
  return element;
}

const find = (element: WarSparkline, selector: string) =>
  element.shadowRoot!.querySelector<HTMLElement>(selector);
const paths = (element: WarSparkline, part: string) =>
  element.shadowRoot!.querySelectorAll(`[part~="${part}"]`).length;

afterEach(() => document.body.replaceChildren());

describe('war-sparkline without the shapes chunk', () => {
  it('draws no stand-in while the load is pending', async () => {
    let resolve!: (module: object) => void;
    stubLoad('shapes', () => new Promise((done) => (resolve = done)));
    const element = mount({ type: 'bar' });
    await settle();
    expect(paths(element, 'marker')).toBe(0);
    resolve(await original.shapes.load());
    await vi.waitFor(() => expect(paths(element, 'bar')).toBe(4));
  });

  it('shows the values of a bar chart as points', async () => {
    stubLoad('shapes', offline);
    const element = mount({ type: 'bar' });
    await vi.waitFor(() => expect(paths(element, 'point')).toBe(4));
  });

  it.each(['pie', 'bullet'] as const)('draws %s as a line', async (type) => {
    stubLoad('shapes', offline);
    const element = mount({ type });
    await vi.waitFor(() => expect(paths(element, 'line')).toBeGreaterThan(0));
  });
});

describe('war-sparkline without the table chunk', () => {
  it('keeps the plot hidden only while the load is pending', async () => {
    stubLoad('table', () => new Promise(() => {}));
    const element = mount({ tableView: true });
    await settle();
    expect(find(element, '[part="plot"]')!.hidden).toBe(true);
  });

  it('keeps showing the plot', async () => {
    stubLoad('table', offline);
    const element = mount({ tableView: true });
    await vi.waitFor(() =>
      expect(find(element, '[part="plot"]')!.hidden).toBe(false),
    );
  });
});

describe('war-sparkline without the worker chunk', () => {
  it('downsamples on the main thread', async () => {
    vi.stubGlobal('Worker', class {});
    stubLoad('worker', offline);
    const element = mount({
      values: Array.from({ length: 50 }, (_, index) => index),
      worker: true,
      downsample: true,
      maxPoints: 10,
    });
    await vi.waitFor(() => expect(element.getMetrics().drawn).toBe(10));
    vi.unstubAllGlobals();
  });
});
