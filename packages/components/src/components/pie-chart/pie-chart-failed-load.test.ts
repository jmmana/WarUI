import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarPieChart } from './war-pie-chart.js';

const original = { ...WarPieChart.features };

/** Gives the layouts feature a fresh entry with a controlled load. */
function stubLoad(load: () => Promise<object>) {
  WarPieChart.features.layouts = { ...original.layouts, load } as never;
}

function mount() {
  const element = Object.assign(new WarPieChart(), {
    data: [
      { label: 'A', value: 50 },
      { label: 'B', value: 30 },
    ],
    noAnimation: true,
    type: 'rose' as const,
  });
  document.body.append(element);
  return element;
}

const marks = (element: WarPieChart) =>
  element.shadowRoot!.querySelectorAll('.mark');

afterEach(() => document.body.replaceChildren());

describe('war-pie-chart without the layouts chunk', () => {
  it('draws no stand-in while the load is pending', async () => {
    let resolve!: (module: object) => void;
    stubLoad(() => new Promise((done) => (resolve = done)));
    const element = mount();
    await new Promise((done) => setTimeout(done, 10));
    expect(marks(element)).toHaveLength(0);
    resolve(await original.layouts.load());
    await vi.waitFor(() => expect(marks(element)).toHaveLength(2));
  });

  it('draws every mark as a plain pie', async () => {
    stubLoad(() => Promise.reject(new Error('offline')));
    const element = mount();
    await vi.waitFor(() => expect(marks(element)).toHaveLength(2));
  });
});
