import { afterEach, describe, expect, it } from 'vitest';
import { mountZoom, settle } from './__fixtures__/zoom-mount.js';

afterEach(() => document.body.replaceChildren());

describe('LINE-A10-F15 range inputs', () => {
  it('shows the window, applies it on Enter and refuses a reversed one', async () => {
    const chart = await mountZoom({ rangeInputs: {} });
    const [from, to] = chart.shadowRoot!.querySelectorAll('input');
    const enter = () =>
      to!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect([from!.value, to!.value]).toEqual(['c0', 'c100']);
    from!.value = 'c10';
    to!.value = 'c20';
    enter();
    await settle(chart);
    expect([from!.value, to!.value]).toEqual(['c10', 'c20']);
    from!.value = 'c30';
    enter();
    expect(to!.getAttribute('aria-invalid')).toBe('true');
    expect(chart.getViewport()!.x[0]).toBeCloseTo(9.5);
  });
});

describe('LINE-A10-F16 range presets', () => {
  it('uses calendar months and presses the one shown', async () => {
    const data = Array.from({ length: 366 }, (_, i) => ({
      category: new Date(Date.UTC(2024, 0, 1 + i - 275)).toISOString().slice(0, 10),
      value: i % 7,
    }));
    const chart = await mountZoom(
      { rangePresets: { items: ['1M', 'All'] } },
      { data, xAxis: { type: 'time' } },
    );
    const [month, all] = chart.shadowRoot!.querySelectorAll('button');
    expect(all!.getAttribute('aria-pressed')).toBe('true');
    expect(month!.getAttribute('aria-label')).toBe('1 month');
    month!.click();
    await new Promise((done) => setTimeout(done, 400));
    await settle(chart);
    const [from, to] = chart.getViewport()!.x;
    // One month before 31 March 2024 is 29 February.
    expect(new Date(to).toISOString().slice(0, 10)).toBe('2024-03-31');
    expect(new Date(from).toISOString().slice(0, 10)).toBe('2024-02-29');
    expect(month!.getAttribute('aria-pressed')).toBe('true');
  });
});
