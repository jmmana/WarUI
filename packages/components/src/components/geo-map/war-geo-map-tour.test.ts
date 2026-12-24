// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import './full.js';
import * as kit from './__fixtures__/geo-map-test-kit.js';
import { computeLonLat } from './geo-map-view-info.js';
import { createEqualAreaProjection } from '@warlockcode/warui-core/geo/projection';
import type { WarGeoMap } from './war-geo-map.js';

const { data, find, regions } = kit;
const mount = async (props: Partial<WarGeoMap> = {}) => {
  const map = await kit.mount({ regions: regions('a', 'b'), data, ...props });
  await map.updateComplete;
  return map;
};

const hit = (map: WarGeoMap, init: KeyboardEventInit, selector = 'svg') => {
  const event = new KeyboardEvent('keydown', {
    bubbles: true,
    composed: true,
    cancelable: true,
    ...init,
  });
  find(map, selector).dispatchEvent(event);
  return event.defaultPrevented;
};

const getEvents = (map: WarGeoMap, name: string) => {
  const seen: Record<string, unknown>[] = [];
  map.addEventListener(name, (event) =>
    seen.push((event as CustomEvent<Record<string, unknown>>).detail),
  );
  return seen;
};

const getStatus = (map: WarGeoMap) =>
  map.shadowRoot!.querySelector('[role="status"]')?.textContent.trim();

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

describe('war-geo-map camera sequence', () => {
  const steps = [
    { type: 'easeTo', zoom: 2, center: [5, 5], duration: 100, caption: 'One' },
    { type: 'pause', duration: 100, caption: 'Two' },
    {
      type: 'flyTo',
      zoom: 4,
      center: [15, 5],
      duration: 100,
      caption: 'Three',
    },
  ] as const;

  const create = async (options = {}) => {
    const map = await mount();
    vi.useFakeTimers({
      toFake: [
        'setTimeout',
        'clearTimeout',
        'requestAnimationFrame',
        'cancelAnimationFrame',
        'performance',
      ],
    });
    const seen = getEvents(map, 'war-sequence-step');
    const ends = getEvents(map, 'war-sequence-end');
    const sequence = await map.createCameraSequence([...steps], options);
    return { map, sequence, seen, ends };
  };

  it('runs the steps in order and ends once', async () => {
    const { map, sequence, seen, ends } = await create();
    const done = sequence.play();
    await vi.advanceTimersByTimeAsync(50);
    expect(seen.map((item) => item['index'])).toEqual([0]);
    await vi.advanceTimersByTimeAsync(500);
    await done;
    expect(seen.map((item) => item['index'])).toEqual([0, 1, 2]);
    expect(ends).toHaveLength(1);
    expect(map.getView().zoom).toBeCloseTo(4);
  });

  it('freezes on pause and goes on with the time that was left', async () => {
    const { map, sequence } = await create();
    void sequence.play();
    await vi.advanceTimersByTimeAsync(60);
    sequence.pause();
    const frozen = map.getView();
    await vi.advanceTimersByTimeAsync(1000);
    expect(map.getView()).toEqual(frozen);
    sequence.resume();
    await vi.advanceTimersByTimeAsync(40);
    expect(map.getView().zoom).toBeGreaterThan(frozen.zoom);
    await vi.advanceTimersByTimeAsync(60);
    expect(map.getView().zoom).toBeCloseTo(2);
    expect(sequence.index).toBe(1);
  });

  it('stays at a step for its hold, leaving the camera alone', async () => {
    const { map } = await create();
    const held = await map.createCameraSequence([
      { type: 'easeTo', zoom: 2, duration: 40, hold: 200 },
      { type: 'easeTo', zoom: 4, duration: 40 },
    ]);
    void held.play();
    await vi.advanceTimersByTimeAsync(120);
    expect(held.index).toBe(0);
    map.setView({ zoom: 3, x: 0, y: 0 });
    await vi.advanceTimersByTimeAsync(40);
    expect(map.getView().zoom).toBe(3);
    await vi.advanceTimersByTimeAsync(300);
    expect(map.getView().zoom).toBeCloseTo(4);
  });

  it('applies the policy when the user takes over', async () => {
    const { map, sequence, seen } = await create();
    void sequence.play();
    await vi.advanceTimersByTimeAsync(30);
    find(map, 'svg').dispatchEvent(
      new MouseEvent('pointerdown', { bubbles: true }),
    );
    expect(sequence.state).toBe('paused');
    expect(seen.at(-1)!['interrupted']).toBe(true);
    sequence.onUserInterrupt = 'stop';
    sequence.resume();
    find(map, 'svg').dispatchEvent(
      new MouseEvent('pointerdown', { bubbles: true }),
    );
    expect(sequence.state).toBe('idle');
  });

  it('loops without an end, jumps fast, and takes many calls', async () => {
    const { map, sequence, ends } = await create({ loop: true });
    const loops = getEvents(map, 'war-sequence-loop');
    void sequence.play();
    await vi.advanceTimersByTimeAsync(700);
    expect(loops.length).toBeGreaterThan(0);
    expect(ends).toEqual([]);
    for (let i = 0; i < 20; i++) sequence.next();
    expect(sequence.index).toBe(2);
    for (let i = 0; i < 20; i++) sequence.previous();
    expect(sequence.index).toBe(0);
    sequence.stop();
    expect(sequence.state).toBe('idle');
  });

  it('plays an empty tour to its end, and stops when the map goes', async () => {
    const { map, sequence } = await create();
    const empty = await map.createCameraSequence([]);
    await empty.play();
    expect(empty.state).toBe('ended');
    void sequence.play();
    map.remove();
    expect(sequence.state).toBe('idle');
  });

  it('shows the bar with its buttons and the step', async () => {
    const { map, sequence } = await create({ controls: true });
    void sequence.play();
    await map.updateComplete;
    expect(find(map, '.tour').textContent).toContain('Step 1 of 3');
    expect(getStatus(map)).toBe('One');
    find<HTMLButtonElement>(map, '.tour button').click();
    expect(sequence.state).toBe('paused');
  });
});

describe('war-geo-map announcements', () => {
  const create = async (announcements: object) => {
    const map = await mount({ a11y: { announcements } });
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    return map;
  };

  it('says the view once after the moves of the user settle', async () => {
    const describe = vi.fn(() => 'Riverside');
    const map = await create({ describe, debounceMs: 100 });
    hit(map, { key: '+' });
    await vi.advanceTimersByTimeAsync(50);
    hit(map, { key: '+' });
    await vi.advanceTimersByTimeAsync(150);
    await map.updateComplete;
    expect(describe).toHaveBeenCalledTimes(1);
    expect(getStatus(map)).toBe('Zoom 2.3, centred near Riverside, north up');
  });

  it('keeps moves from code quiet unless asked', async () => {
    const map = await create({ debounceMs: 10, include: ['zoom'] });
    map.zoomIn();
    await vi.advanceTimersByTimeAsync(50);
    expect(getStatus(map)).toBe('');
    map.a11y = {
      announcements: { debounceMs: 10, include: ['zoom'], apiMoves: true },
    };
    map.zoomIn();
    await vi.advanceTimersByTimeAsync(50);
    await map.updateComplete;
    expect(getStatus(map)).toBe('Zoom 2.3');
  });

  it('drops a late answer and survives a failing resolver', async () => {
    let answer!: (name: string) => void;
    const describe = vi
      .fn()
      .mockImplementationOnce(
        () => new Promise<string>((done) => (answer = done)),
      )
      .mockImplementation(() => {
        throw new Error('no gazetteer');
      });
    const map = await create({ describe, debounceMs: 10 });
    hit(map, { key: '+' });
    await vi.advanceTimersByTimeAsync(20);
    hit(map, { key: '+' });
    await vi.advanceTimersByTimeAsync(20);
    answer('Old place');
    await vi.advanceTimersByTimeAsync(20);
    await map.updateComplete;
    expect(getStatus(map)).toBe('Zoom 2.3, north up');
  });

  it('removes the live region when turned off', async () => {
    const map = await create({ enabled: false });
    await map.updateComplete;
    expect(map.shadowRoot!.querySelector('[role="status"]')).toBe(null);
  });

  it('finds longitude and latitude back from the drawing', () => {
    const project = createEqualAreaProjection(0);
    const [lon, lat] = computeLonLat(project, project(32, -41), 0);
    expect(lon).toBeCloseTo(32, 3);
    expect(lat).toBeCloseTo(-41, 3);
  });
});
