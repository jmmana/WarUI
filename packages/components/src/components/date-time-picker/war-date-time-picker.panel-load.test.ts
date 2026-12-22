import { afterEach, describe, expect, it } from 'vitest';
import { WarDateTimePicker } from './war-date-time-picker.js';

const feature = WarDateTimePicker.features['panel'];
const real = feature.load;
const setLoad = (load: () => Promise<object>): void => {
  Object.assign(feature, { load });
};

async function mount(): Promise<WarDateTimePicker> {
  const el = document.createElement('war-date-time-picker');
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
