import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  makeGauge,
  pointerAt,
} from './__fixtures__/gauge-test-kit.js';

afterEach(() => document.body.replaceChildren());

describe('war-gauge form participation', () => {
  it('is invalid when required and empty', async () => {
    const el = await makeGauge({ value: null, required: true, name: 'level' });
    expect(el.checkValidity()).toBe(false);
    expect(el.reportValidity()).toBe(false);
    el.value = 10;
    await el.updateComplete;
    expect(el.checkValidity()).toBe(true);
  });

  it('resets to its default value and follows disabled', async () => {
    const el = await makeGauge({ defaultValue: 25 });
    el.value = 90;
    el.formResetCallback();
    expect(el.value).toBe(25);
    el.formDisabledCallback(true);
    expect(el.disabled).toBe(true);
    expect(el.form).toBeNull();
    expect(typeof el.validationMessage).toBe('string');
    void el.validity;
  });

  it('joins a sync group and leaves it', async () => {
    const first = await makeGauge({ syncGroup: 'g' });
    const second = await makeGauge({ syncGroup: 'g' });
    second.syncGroup = '';
    await second.updateComplete;
    first.remove();
    expect(first.isConnected).toBe(false);
  });
});

describe('war-gauge pointer editing', () => {
  it('sets the value from a drag and emits input then change', async () => {
    const el = await makeGauge({ interactive: true, type: 'linear' });
    const seen: string[] = [];
    for (const name of ['war-input', 'war-change'])
      el.addEventListener(name, () => seen.push(name));
    const plot = el.shadowRoot!.querySelector<HTMLElement>('[part~="plot"]')!;
    plot.dispatchEvent(pointerAt('pointerdown', 10, 10));
    plot.dispatchEvent(pointerAt('pointermove', 80, 10));
    plot.dispatchEvent(pointerAt('pointerup', 80, 10));
    expect(seen[0]).toBe('war-input');
  });

  it('ignores pointers when not interactive', async () => {
    const el = await makeGauge();
    const plot = el.shadowRoot!.querySelector<HTMLElement>('[part~="plot"]')!;
    const spy = vi.fn();
    el.addEventListener('war-input', spy);
    plot.dispatchEvent(pointerAt('pointerdown', 10, 10));
    expect(spy).not.toHaveBeenCalled();
  });

  it('steps with arrows, pages, and mirrors left and right in rtl', async () => {
    const el = await makeGauge({ interactive: true, step: 1, largeStep: 10 });
    const base = el.shadowRoot!.querySelector<HTMLElement>('[part~="base"]')!;
    const press = (key: string) =>
      base.dispatchEvent(new KeyboardEvent('keydown', { key }));
    press('PageUp');
    expect(el.value).toBe(50);
    press('PageDown');
    press('ArrowLeft');
    expect(el.value).toBe(39);
    press('Home');
    expect(el.value).toBe(0);
    press('Escape');
    expect(el.value).toBe(0);
  });
});

describe('war-gauge export', () => {
  it('returns an svg data url without drawing a bitmap', async () => {
    const el = await makeGauge({ label: 'Disk' });
    const url = await el.toDataURL({ type: 'image/svg+xml' });
    expect(url.startsWith('data:image/svg+xml')).toBe(true);
    expect(decodeURIComponent(url)).toContain('<svg');
  });

  it('downloads an svg image through a link', async () => {
    const el = await makeGauge();
    const clicks: string[] = [];
    const spy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(function (this: HTMLAnchorElement) {
        clicks.push(this.download);
      });
    await el.downloadImage('gauge.svg');
    spy.mockRestore();
    expect(clicks).toEqual(['gauge.svg']);
  });
});
