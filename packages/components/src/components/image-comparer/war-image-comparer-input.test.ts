// Keyboard and pointer handling on the stage of the image comparer.
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarImageComparer } from './war-image-comparer.js';
import './war-image-comparer.js';

afterEach(() => document.body.replaceChildren());

async function mount(
  props: Partial<WarImageComparer> = {},
): Promise<WarImageComparer> {
  const element = document.createElement('war-image-comparer');
  Object.assign(element, { beforeSrc: 'a.png', afterSrc: 'b.png' }, props);
  document.body.append(element);
  await element.updateComplete;
  await vi.dynamicImportSettled();
  await element.updateComplete;
  return element;
}

const part = (el: WarImageComparer, selector: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(selector)!;
const press = (el: WarImageComparer, key: string) =>
  part(el, '[role=slider]').dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true }),
  );
/** A pointer event at a share of the 400 x 250 box that stands in for the stage. */
const point = (el: WarImageComparer, type: string, x: number, y = 50) =>
  part(el, '.stage').dispatchEvent(
    new MouseEvent(type, {
      bubbles: true,
      composed: true,
      clientX: x * 4,
      clientY: y * 2.5,
    }),
  );

describe('war-image-comparer input', () => {
  it('moves by steps, pages and to the ends, mirrored in right to left', async () => {
    const element = await mount({ step: 5 });
    press(element, 'ArrowRight');
    expect(element.position).toBe(55);
    press(element, 'ArrowUp');
    expect(element.position).toBe(50);
    press(element, 'PageDown');
    expect(element.position).toBe(60);
    press(element, 'Home');
    expect(element.position).toBe(0);
    element.style.direction = 'rtl';
    await element.updateComplete;
    press(element, 'ArrowLeft');
    expect(element.position).toBe(5);
  });

  it('follows a drag and reports its start and end', async () => {
    const element = await mount();
    const events: string[] = [];
    for (const name of ['war-drag-start', 'war-drag-end'])
      element.addEventListener(name, () => events.push(name));
    point(element, 'pointerdown', 20);
    expect(element.position).toBe(20);
    point(element, 'pointermove', 70);
    expect(element.position).toBe(70);
    point(element, 'pointerup', 70);
    point(element, 'pointermove', 10);
    expect(element.position).toBe(70);
    expect(events).toEqual(['war-drag-start', 'war-drag-end']);
  });

  it('only starts a drag on the handle when the drag mode asks for it', async () => {
    const element = await mount({ dragMode: 'handle' });
    point(element, 'pointerdown', 20);
    expect(element.position).toBe(50);
  });

  it('pans instead of moving the divider when zoomed', async () => {
    const element = await mount();
    element.setView({ zoom: 2 });
    await element.updateComplete;
    point(element, 'pointerdown', 20);
    point(element, 'pointermove', 30);
    point(element, 'pointerup', 30);
    expect(element.position).toBe(50);
    expect(element.getView().x).toBe(40);
  });

  it('adds a numbered note where the pointer lands while annotating', async () => {
    const element = await mount({ annotating: true });
    point(element, 'pointerdown', 25, 40);
    expect(element.notes).toEqual([{ x: 25, y: 40, text: '1' }]);
    expect(element.position).toBe(50);
  });

  it('measures the distance between two points', async () => {
    const element = await mount({ measure: true });
    point(element, 'pointerdown', 10, 40);
    point(element, 'pointerdown', 20, 40);
    expect(element.distance).toBe(40);
    point(element, 'pointerdown', 50, 40);
    expect(element.distance).toBeNull();
  });
});
