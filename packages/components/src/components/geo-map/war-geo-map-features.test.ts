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

const spot = (id: string) => ({ id, label: `Spot ${id}`, lon: 5, lat: 5 });

test('lists the points that no zoom separates', async () => {
  const map = await mount({
    points: [spot('one'), spot('two')],
    maxZoom: 2,
  });
  const chosen: string[] = [];
  map.addEventListener('war-point-click', (event) => {
    const { points } = (event as CustomEvent<{ points: { id: string }[] }>)
      .detail;
    chosen.push(points.map((p) => p.id).join());
  });
  const click = () =>
    find(map, '[data-marker]').dispatchEvent(
      new MouseEvent('click', { bubbles: true }),
    );
  await expect.poll(() => findAll(map, '[data-marker]').length).toBe(1);
  click();
  await map.updateComplete;
  expect(map.getView().zoom).toBe(2);
  click();
  await expect.poll(() => findAll(map, '.stack li button').length).toBe(2);
  findAll(map, '.stack li button')[1]!.click();
  expect(chosen.at(-1)).toBe('two');
  find(map, '.stack').dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
  );
  await expect.poll(() => findAll(map, '.stack')).toHaveLength(0);
});

test('draws thousands of places as a few paths', async () => {
  const points = Array.from({ length: 2000 }, (_, i) => ({
    lon: (i % 100) / 5,
    lat: Math.floor(i / 100) / 2,
  }));
  const map = await mount({ points, noCluster: true });
  await expect.poll(() => findAll(map, '.dot').length).toBeGreaterThan(0);
  expect(findAll(map, '[data-marker]')).toHaveLength(0);
  expect(findAll(map, '.dot').length).toBeLessThan(5);
});

test('shows no load failure on a map without places', async () => {
  const map = await mount({ selectionMode: 'multiple' });
  await new Promise((done) => setTimeout(done, 20));
  await map.updateComplete;
  expect(findAll(map, '[part="feature"]')).toHaveLength(0);
});
