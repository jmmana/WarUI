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
