import { afterEach, expect, test, vi } from 'vitest';
import './war-geo-map.js';
import { findAll, mount, regions } from './__fixtures__/geo-map-test-kit.js';

afterEach(() => document.body.replaceChildren());

test('places and tiles load their code when first used', async () => {
  const map = await mount({ regions: regions('a') });
  expect(findAll(map, '.marker')).toHaveLength(0);
  map.points = [{ lon: 1, lat: 1 }];
  map.tileUrl = '/t/{z}/{x}/{y}';
  await vi.waitFor(() => {
    expect(findAll(map, '.marker')).toHaveLength(1);
    expect(findAll(map, 'image').length).toBeGreaterThan(0);
  });
});

test('values set before the element is defined are kept', async () => {
  const early = document.createElement('war-geo-map');
  early.regions = regions('a', 'b');
  document.body.append(early);
  await early.updateComplete;
  expect(findAll(early, '.region')).toHaveLength(2);
});

test('works inside another shadow root', async () => {
  const host = document.body.appendChild(document.createElement('div'));
  const root = host.attachShadow({ mode: 'open' });
  const map = document.createElement('war-geo-map');
  map.regions = regions('a');
  root.append(map);
  await map.updateComplete;
  expect(findAll(map, '.region')).toHaveLength(1);
});
