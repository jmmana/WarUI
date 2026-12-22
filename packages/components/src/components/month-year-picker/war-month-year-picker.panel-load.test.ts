import { afterEach, describe, expect, it } from 'vitest';
import { WarMonthYearPicker } from './war-month-year-picker.js';

const feature = WarMonthYearPicker.features['panel']!;
const real = feature.load;

/** A subclass with its own panel feature, so a loaded module is not reused. */
function define(tag: string, load: () => Promise<object>): typeof WarMonthYearPicker {
  class Custom extends WarMonthYearPicker {
    static override features = { ...WarMonthYearPicker.features, panel: { ...feature, load } };
  }
  customElements.define(tag, Custom);
  return Custom;
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));
const query = (el: WarMonthYearPicker, selector: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(selector);

describe('panel feature loading', () => {
  afterEach(() => document.body.replaceChildren());

  it('shows no empty popup and keeps an open made before the chunk arrives', async () => {
    let release = (): void => {};
    const gate = new Promise<void>((resolve) => (release = resolve));
    const Delayed = define('war-month-delayed', () => gate.then(real));
    const el = new Delayed();
    el.value = '2024-05';
    document.body.append(el);
    el.open = true;
    await flush();
    expect(query(el, '.myp-popup')).toBeNull();
    release();
    await el.updateComplete;
    expect(el.open).toBe(true);
    expect(query(el, '.myp-popup .myp-grid')).not.toBeNull();
  });

  it('tells a failed load, keeps the value and retries', async () => {
    let fail = true;
    const Failing = define('war-month-failing', () =>
      fail ? Promise.reject(new Error('offline')) : real(),
    );
    const el = new Failing();
    el.inline = true;
    el.value = '2024-05';
    document.body.append(el);
    await el.updateComplete;
    await flush();
    await el.updateComplete;
    expect(query(el, '[part=load-error]')?.textContent).toContain('could not load');
    expect(query(el, '.myp-grid')).toBeNull();
    fail = false;
    query(el, '[part=retry]')!.click();
    await el.updateComplete;
    await flush();
    await el.updateComplete;
    expect(query(el, '[part=load-error]')).toBeNull();
    expect(query(el, '.myp-grid')).not.toBeNull();
    expect((el.value as { key: string }).key ?? el.value).toBeTruthy();
  });
});
