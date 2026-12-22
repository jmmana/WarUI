// @vitest-environment happy-dom
import { expect, test } from 'vitest';
import './war-geo-map.js';
import * as kit from './__fixtures__/geo-map-test-kit.js';
import type { WarGeoMap } from './war-geo-map.js';

const { data, find, findAll, press, regions } = kit;
const mount = (props: Partial<WarGeoMap> = {}) =>
  kit.mount({ regions: regions('a', 'b'), data, ...props });

const PARTS = ['zoom', 'tooltip', 'legend', 'selection', 'drill', 'projection'];
const getLoaded = (map: object) =>
  PARTS.filter((name) =>
    (map as { feature(name: string): unknown }).feature(name),
  );

test('loads a part only when the page uses it', async () => {
  const bare = await mount({ noZoom: true, noTooltip: true, legend: 'none' });
  expect(getLoaded(bare)).toEqual([]);
  expect(findAll(bare, '.region')).toHaveLength(2);
  const usual = await mount();
  await usual.updateComplete;
  expect(getLoaded(usual)).toEqual(['zoom', 'tooltip', 'legend']);
});

test('keeps clicks and keys made while their code arrives', async () => {
  const map = await mount({ noZoom: true });
  map.selectionMode = 'multiple';
  map
    .shadowRoot!.querySelector<SVGElement>('[data-key]')!
    .dispatchEvent(new MouseEvent('click', { bubbles: true }));
  await map.updateComplete;
  await expect.poll(() => map.selected).toEqual(['a']);
  press(find(map, '[data-key="b"]'), 'Enter');
  await expect.poll(() => map.selected).toEqual(['a', 'b']);
});

test('waits for another projection instead of drawing twice', async () => {
  const map = await mount({ projection: 'mercator' });
  await map.updateComplete;
  await map.updateComplete;
  expect(findAll(map, '.region')).toHaveLength(2);
});
