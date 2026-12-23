import { afterEach, describe, expect, test, vi } from 'vitest';
import '../../locales/es.js';
import './full.js';
import {
  data,
  find,
  findAll,
  mount,
  press,
  regions,
} from './__fixtures__/geo-map-test-kit.js';

afterEach(() => document.body.replaceChildren());

const click = (node: Element) =>
  node.dispatchEvent(
    new MouseEvent('click', { bubbles: true, composed: true }),
  );

describe('war-geo-map regions', () => {
  test('draws one named path per region with its value', async () => {
    const map = await mount({
      regions: regions('a', 'b', 'c'),
      data,
      unit: 'units',
    });
    const paths = findAll(map, '.region');
    expect(paths.map((p) => p.getAttribute('aria-label'))).toEqual([
      'Zone A: 10 units',
      'Zone B: 30 units',
      'Zone C: No data',
    ]);
    expect(paths[0]!.getAttribute('d')).toMatch(/^M.*Z$/);
    expect(paths[2]!.style.fill).toContain('--war-geo-no-data');
    expect(find(map, '.scale').textContent).toContain('10 units');
    expect(find(map, '.no-data').textContent).toContain('No data');
  });

  test('never reads names as HTML', async () => {
    const map = await mount({
      regions: {
        ...regions('a'),
        features: [
          {
            ...regions('a').features[0]!,
            properties: { name: '<img src=x>' },
          },
        ],
      },
      data,
      table: 'visible',
    });
    await map.updateComplete;
    expect(findAll(map, 'img')).toHaveLength(0);
    expect(find(map, 'tbody th').textContent).toContain('<img src=x>');
  });

  test('stepped scale: legend toggles mute a class', async () => {
    const map = await mount({
      regions: regions('a', 'b'),
      data,
      scale: 'stepped',
      steps: 2,
    });
    const buttons = findAll(map, '.legend button');
    expect(buttons.map((b) => b.textContent.trim())).toEqual([
      '\u206610 – 20\u2069',
      '\u206620 – 30\u2069',
    ]);
    buttons[0]!.click();
    await map.updateComplete;
    expect(find(map, '[data-key="a"]').classList.contains('off')).toBe(true);
    expect(find(map, '[data-key="b"]').classList.contains('off')).toBe(false);
  });

  test('categorical scale takes a colour per category', async () => {
    const map = await mount({
      regions: regions('a', 'b'),
      data: [
        { key: 'a', value: 'north' },
        { key: 'b', value: 'south' },
      ],
      scale: 'categorical',
      colors: { north: 'var(--north)', south: 'var(--south)' },
    });
    expect(find(map, '[data-key="a"]').getAttribute('style')).toContain(
      '--north',
    );
    expect(findAll(map, '.legend li')).toHaveLength(2);
  });

  test('shows the empty, loading and error states', async () => {
    const map = await mount({});
    expect(find(map, '.state').textContent).toContain('No regions');
    map.loading = true;
    await map.updateComplete;
    expect(find(map, '.state').textContent).toContain('Loading');
    map.loading = false;
    map.error = 'Broken';
    await map.updateComplete;
    expect(find(map, '[role="alert"]').textContent).toContain('Broken');
  });

  test('speaks Spanish', async () => {
    const map = await mount({ regions: regions('a'), locale: 'es' });
    expect(find(map, '.region').getAttribute('aria-label')).toBe(
      'Zone A: Sin datos',
    );
    expect(find(map, '[part="zoom-in"]').getAttribute('aria-label')).toBe(
      'Acercar',
    );
  });
});

describe('war-geo-map sources', () => {
  test('converts TopoJSON', async () => {
    const map = await mount({
      regions: {
        type: 'Topology',
        arcs: [
          [
            [0, 0],
            [5, 0],
            [5, 5],
            [0, 0],
          ],
        ],
        objects: {
          zones: { type: 'Polygon', id: 't', arcs: [[0]] },
        },
      },
    });
    await vi.waitFor(() => expect(findAll(map, '.region')).toHaveLength(1));
  });

  test('asks a provider per level and offers Retry after a failure', async () => {
    let calls = 0;
    const map = await mount({
      drill: true,
      regions: ({ path }) => {
        if (++calls === 1) return Promise.reject(new Error('offline'));
        return Promise.resolve(
          path.length ? regions('a1', 'a2') : regions('a', 'b'),
        );
      },
    });
    await vi.waitFor(() => expect(find(map, '.state button')).not.toBeNull());
    find<HTMLButtonElement>(map, '.state button').click();
    await vi.waitFor(() => expect(findAll(map, '.region')).toHaveLength(2));
    click(find(map, '[data-key="a"]'));
    await vi.waitFor(() =>
      expect(find(map, '.region').dataset['key']).toBe('a1'),
    );
    expect(map.path).toEqual(['a']);
    find<HTMLButtonElement>(map, '[part="back"]').click();
    await vi.waitFor(() =>
      expect(find(map, '.region').dataset['key']).toBe('a'),
    );
  });

  test('a cancelled drill stays on the level', async () => {
    const map = await mount({ regions: regions('a'), drill: true });
    map.addEventListener('war-drill', (event) => event.preventDefault());
    click(find(map, '.region'));
    expect(map.path).toEqual([]);
  });
});

describe('war-geo-map interaction', () => {
  test('selects one or several regions', async () => {
    const map = await mount({
      regions: regions('a', 'b'),
      selectionMode: 'multiple',
    });
    const changes = vi.fn();
    map.addEventListener('war-selection-change', changes);
    click(find(map, '[data-key="a"]'));
    press(find(map, '[data-key="b"]'), 'Enter');
    expect(map.selected).toEqual(['a', 'b']);
    map.selectionMode = 'single';
    await map.updateComplete;
    click(find(map, '[data-key="a"]'));
    expect(map.selected).toEqual(['b']);
    press(find(map, '[data-key="a"]'), 'Escape');
    expect(map.selected).toEqual([]);
    expect(changes).toHaveBeenCalledTimes(4);
  });

  test('zooms with keys and buttons, pans and resets', async () => {
    const map = await mount({ regions: regions('a', 'b', 'c') });
    const drawing = find(map, '.map svg');
    press(drawing, '+');
    expect(map.getView().zoom).toBeCloseTo(1.5);
    const before = map.getView().x;
    press(drawing, 'ArrowRight');
    expect(map.getView().x).toBeLessThan(before);
    press(drawing, '0');
    expect(map.getView()).toEqual({ zoom: 1, x: 0, y: 0 });
    map.zoomIn();
    await map.updateComplete;
    find<HTMLButtonElement>(map, '[part="reset"]').click();
    expect(map.getView().zoom).toBe(1);
    expect(map.zoomToRegion('b')).toBe(true);
    expect(map.getView().zoom).toBeGreaterThan(1);
    expect(map.zoomToRegion('none')).toBe(false);
  });

  test('arrows move focus between neighbouring regions', async () => {
    const map = await mount({ regions: regions('a', 'b', 'c') });
    const first = find(map, '[data-key="a"]');
    expect(first.getAttribute('tabindex')).toBe('0');
    press(first, 'ArrowRight');
    await vi.waitFor(() =>
      expect(find(map, '[data-key="b"]').getAttribute('tabindex')).toBe('0'),
    );
  });

  test('shows a tooltip on focus', async () => {
    const map = await mount({ regions: regions('a'), data });
    find(map, '.region').dispatchEvent(
      new FocusEvent('focusin', { bubbles: true, composed: true }),
    );
    await map.updateComplete;
    expect(find(map, '[role="tooltip"]').textContent).toContain('Zone A');
  });
});

const points = [
  { id: 'p1', lon: 1, lat: 1, label: 'One', value: 4 },
  { id: 'p2', lon: 1.1, lat: 1.1, label: 'Two', value: 6 },
  { id: 'p3', lon: 18, lat: 8, label: 'Three', value: 1 },
];

describe('war-geo-map places and layers', () => {
  test('clusters near points and zooms into a cluster', async () => {
    const map = await mount({ regions: regions('a', 'b'), points });
    const cluster = find(map, '.marker.cluster');
    expect(cluster.getAttribute('aria-label')).toBe('2 places, 10');
    expect(findAll(map, '.marker')).toHaveLength(2);
    click(cluster);
    expect(map.getView().zoom).toBeGreaterThan(1);
    map.noCluster = true;
    map.resetView();
    await map.updateComplete;
    expect(findAll(map, '.marker')).toHaveLength(3);
  });

  test('draws flows between points, regions and coordinates', async () => {
    const map = await mount({
      regions: regions('a', 'b'),
      points,
      flows: [
        { from: 'p1', to: 'b', value: 5 },
        { from: [0, 0], to: 'p3' },
        { from: 'missing', to: 'p3' },
      ],
    });
    expect(findAll(map, '.flow')).toHaveLength(2);
  });

  test('tiles come from the template, with their attribution', async () => {
    const map = await mount({
      regions: regions('a'),
      tileUrl: '/tiles/{z}/{x}/{y}.png',
      attribution: 'Tiles by the application',
    });
    expect(find(map, 'image').getAttribute('href')).toMatch(
      /^\/tiles\/\d+\/\d+\/\d+\.png$/,
    );
    expect(find(map, '.attribution').textContent).toContain('application');
    expect(await map.toSVG()).not.toContain('/tiles/');
  });

  test('the table lists every figure and sorts', async () => {
    const map = await mount({ regions: regions('a', 'b'), data, points });
    find<HTMLButtonElement>(map, '[part="table-toggle"]').click();
    await vi.waitFor(() => expect(findAll(map, 'tbody tr')).toHaveLength(5));
    const header = () => findAll(map, 'thead button')[2]!;
    header().click();
    await map.updateComplete;
    header().click();
    await map.updateComplete;
    expect(find(map, 'thead th:nth-child(3)').getAttribute('aria-sort')).toBe(
      'descending',
    );
    expect(find(map, 'tbody th').textContent).toContain('Zone B');
  });

  test('exports CSV and SVG with the legend', async () => {
    const map = await mount({
      regions: regions('a', 'b'),
      data: [{ key: 'a', value: 1 }],
      heading: 'Sales',
    });
    expect(await map.toCSV()).toContain('Zone A,Region,1');
    const text = await map.toSVG();
    expect(text).toContain('Sales');
    expect(text).toContain('No data');
  });
});
