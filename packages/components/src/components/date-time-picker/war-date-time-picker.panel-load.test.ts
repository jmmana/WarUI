import { afterEach, describe, expect, it } from 'vitest';
import { WarDateTimePicker } from './war-date-time-picker.js';

const feature = WarDateTimePicker.features['panel'];
const real = feature.load;
const setLoad = (load: () => Promise<object>): void => {
  Object.assign(feature, { load });
};

async function mount(): Promise<WarDateTimePicker> {
  const el = new WarDateTimePicker();
  el.value = '2024-05-10T09:30';
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const query = (el: WarDateTimePicker, selector: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(selector);
const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('panel feature loading', () => {
  afterEach(() => document.body.replaceChildren());

  it('tells a failed load, keeps the value and retries', async () => {
    setLoad(() => Promise.reject(new Error('offline')));
    const el = await mount();
    el.open = true;
    await el.updateComplete;
    await flush();
    await el.updateComplete;
    expect(el.open).toBe(false);
    expect(query(el, '[part=load-error]')).not.toBeNull();
    expect(el.value).toBe('2024-05-10T09:30');
    expect(el.checkValidity()).toBe(true);
    setLoad(real);
    query(el, '[part=load-error] [part=retry]')!.click();
    await el.updateComplete;
    await flush();
    await el.updateComplete;
    expect(el.open).toBe(true);
    expect(query(el, '[part=load-error]')).toBeNull();
    expect(query(el, '[data-cell]')).not.toBeNull();
  });

  it('keeps an open made before the chunk arrives', async () => {
    // A second feature object, so the module of the first test is not reused.
    let release = (): void => {};
    const gate = new Promise<void>((resolve) => (release = resolve));
    class Delayed extends WarDateTimePicker {
      static override features = {
        ...WarDateTimePicker.features,
        panel: { ...feature, load: () => gate.then(real) },
      };
    }
    customElements.define('war-delayed-picker', Delayed);
    const el = new Delayed();
    el.value = '2024-05-10T09:30';
    document.body.append(el);
    el.open = true;
    await flush();
    const input = query(el, 'input') as HTMLInputElement;
    expect(input.value).not.toBe('');
    expect(query(el, '[data-cell]')).toBeNull();
    release();
    await el.updateComplete;
    await el.updateComplete;
    expect(query(el, '[data-cell]')).not.toBeNull();
  });
});

/** The month in view and the days drawn, as a user of the picker sees them. */
const readView = (el: WarDateTimePicker) => [
  el.getState().visibleMonth,
  !!query(el, '[data-day="2024-03-11"]'),
];

describe('picker opened before its panel arrives', () => {
  afterEach(() => document.body.replaceChildren());

  it('keeps its month and is ready with updateComplete', async () => {
    const { Gated, release } = defineGated('war-gated-range');
    const el = new Gated();
    Object.assign(el, {
      mode: 'date',
      valueType: 'iso',
      isoFormat: 'date',
      selection: 'range',
      viewDate: Date.UTC(2024, 2, 15),
      open: true,
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-14' },
    });
    document.body.append(el);
    await flush();
    release();
    await el.updateComplete;
    expect(readView(el)).toEqual(['2024-03', true]);
    el.open = false;
    await el.updateComplete;
    el.open = true;
    await el.updateComplete;
    expect(el.getState().isOpen).toBe(true);
  });
});

/** A picker class whose panel chunk arrives when the test says so. */
function defineGated(tag: string, fails = false) {
  let release = (): void => {};
  const gate = new Promise<void>((resolve) => (release = resolve));
  class Gated extends WarDateTimePicker {
    static override features = {
      ...WarDateTimePicker.features,
      panel: {
        ...feature,
        load: () =>
          gate.then(() =>
            fails ? Promise.reject(new Error('offline')) : real(),
          ),
      },
    };
  }
  customElements.define(tag, Gated);
  return { Gated, release: () => release() };
}

describe('inline picker waiting for its panel', () => {
  afterEach(() => document.body.replaceChildren());

  it('is painted whole, with the value in the form and calls queued', async () => {
    const { Gated, release } = defineGated('war-gated-inline');
    const el = new Gated();
    el.display = 'inline';
    el.name = 'when';
    el.value = '2024-05-10T09:30';
    const form = document.createElement('form');
    form.append(el);
    document.body.append(form);
    await flush();
    expect(el.hasAttribute('data-panel-pending')).toBe(true);
    expect(el.value).toBe('2024-05-10T09:30');
    expect(el.checkValidity()).toBe(true);
    expect(el.focusDate('2024-05-20')).toBe(true);
    release();
    await el.updateComplete;
    await flush();
    await el.updateComplete;
    expect(el.hasAttribute('data-panel-pending')).toBe(false);
    expect(query(el, '[data-cell]')).not.toBeNull();
    expect(el.shadowRoot!.activeElement?.getAttribute('data-day')).toBe(
      '2024-05-20',
    );
  });

  it('is released with the error and Retry when the load fails', async () => {
    const { Gated, release } = defineGated('war-failing-inline', true);
    const el = new Gated();
    el.display = 'inline';
    el.value = '2024-05-10T09:30';
    document.body.append(el);
    await flush();
    release();
    await el.updateComplete;
    await flush();
    await el.updateComplete;
    expect(el.hasAttribute('data-panel-pending')).toBe(false);
    expect(query(el, '[part=load-error] [part=retry]')).not.toBeNull();
  });
});
