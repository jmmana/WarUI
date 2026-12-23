// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from 'vitest';
import './war-geo-map.js';
import * as kit from './__fixtures__/geo-map-test-kit.js';
import type { WarGeoMap } from './war-geo-map.js';

const { data, find, press, regions } = kit;

type Loaded = { feature(name: string): unknown };

/** A map that announces, with the code of each part arriving on its own. */
async function mount() {
  const map = await kit.mount({
    regions: regions('a', 'b'),
    data,
    a11y: { announcements: { debounceMs: 10, include: ['zoom'] } },
  });
  await vi.waitFor(() => {
    for (const name of ['announcements', 'keyboard', 'zoom'])
      expect((map as unknown as Loaded).feature(name)).toBeDefined();
  });
  await map.updateComplete;
  return map;
}

const getStatus = (map: WarGeoMap) =>
  map.shadowRoot!.querySelector('[role="status"]')?.textContent.trim();

const expectStatus = (map: WarGeoMap, text: string) =>
  vi.waitFor(() => expect(getStatus(map)).toBe(text));

const point = (map: WarGeoMap, type: string, clientX: number) =>
  find(map, 'svg').dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      composed: true,
      pointerId: 1,
      pointerType: 'mouse',
      button: 0,
      buttons: 1,
      clientX,
    }),
  );

afterEach(() => document.body.replaceChildren());

it('announces a move made with the wheel', async () => {
  const map = await mount();
  find(map, 'svg').dispatchEvent(
    new WheelEvent('wheel', { bubbles: true, composed: true, deltaY: -200 }),
  );
  await expectStatus(map, 'Zoom 1.5');
});

it('announces a move made by dragging', async () => {
  const map = await mount();
  map.setView({ zoom: 2, x: -100, y: -100 });
  await new Promise((done) => setTimeout(done, 30));
  expect(getStatus(map)).toBe('');
  point(map, 'pointerdown', 200);
  point(map, 'pointermove', 260);
  point(map, 'pointerup', 260);
  await expectStatus(map, 'Zoom 2');
});

it('announces the first key, pressed before its code is here', async () => {
  const map = await mount();
  map.interactions = {};
  expect((map as unknown as Loaded).feature('bindings')).toBeUndefined();
  press(find(map, 'svg'), '+');
  // The key is answered in a later task than the one it was pressed in.
  await expectStatus(map, 'Zoom 1.5');
});
