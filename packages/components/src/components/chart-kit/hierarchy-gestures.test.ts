import { afterEach, describe, expect, it } from 'vitest';
import { WarTreemap } from '../treemap/war-treemap.js';

const data = [
  { id: 'a', value: 6 },
  { id: 'b', value: 2 },
];

async function mount(props: Partial<WarTreemap> = {}) {
  const element = new WarTreemap();
  Object.assign(element, { data, noAnimation: true }, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}

const scroll = (element: WarTreemap) =>
  element.shadowRoot!.dispatchEvent(
    new WheelEvent('wheel', { deltaY: -100, cancelable: true }),
  );

afterEach(() => document.body.replaceChildren());

describe('hierarchy gestures', () => {
  it('zooms with the wheel once zoomable, also after a reconnect', async () => {
    const element = await mount({ zoomable: true });
    scroll(element);
    expect(element.zoom).toBeCloseTo(1.2);
    element.remove();
    scroll(element);
    expect(element.zoom).toBeCloseTo(1.2);
    document.body.append(element);
    scroll(element);
    expect(element.zoom).toBeCloseTo(1.44);
  });

  it('leaves the wheel to the page otherwise', async () => {
    const element = await mount();
    expect(scroll(element)).toBe(true);
    expect(element.zoom).toBe(1);
  });
});
