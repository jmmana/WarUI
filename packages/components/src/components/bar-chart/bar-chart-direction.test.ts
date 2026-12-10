import { afterEach, describe, expect, it } from 'vitest';
import { mount } from './bar-chart-test-kit.js';

afterEach(() => document.body.replaceChildren());
const xs = (c: HTMLElement) =>
  [...c.shadowRoot!.querySelectorAll('.value-tick')].map((n) =>
    Number(n.getAttribute('y')),
  );

describe('reversed value axis and auto direction', () => {
  it('valueAxisReversed flips the tick order', async () => {
    const a = await mount();
    const b = await mount({ valueAxisReversed: true });
    expect(xs(a)[0]! > xs(a).at(-1)!).toBe(true);
    expect(xs(b)[0]! < xs(b).at(-1)!).toBe(true);
  });
  it("auto follows the container's CSS direction", async () => {
    const ltr = await mount({
      orientation: 'horizontal',
      textDirection: 'auto',
    });
    const rtl = await mount({
      orientation: 'horizontal',
      textDirection: 'auto',
    });
    rtl.style.direction = 'rtl';
    rtl.requestUpdate();
    await rtl.updateComplete;
    const bar = (c: HTMLElement) =>
      Number(c.shadowRoot!.querySelector('.bar')!.getAttribute('x'));
    expect(bar(rtl)).toBeGreaterThan(bar(ltr));
  });
});
