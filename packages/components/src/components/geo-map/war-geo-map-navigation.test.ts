// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import './full.js';
import * as kit from './__fixtures__/geo-map-test-kit.js';
import type { WarGeoInteractionOptions } from './geo-map-types.js';
import type { WarGeoMap } from './war-geo-map.js';

const { data, find, regions } = kit;
const mount = async (props: Partial<WarGeoMap> = {}) => {
  const map = await kit.mount({ regions: regions('a', 'b'), data, ...props });
  await map.updateComplete;
  return map;
};

/** A map with `interactions` set, as an application would assign it. */
const mountKeys = async (options: WarGeoInteractionOptions) => {
  const map = await mount();
  map.interactions = options;
  await map.updateComplete;
  await vi.waitFor(() =>
    expect(
      (map as unknown as { feature(n: string): unknown }).feature('bindings'),
    ).toBeDefined(),
  );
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

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

describe('war-geo-map key bindings', () => {
  it('switches to the physical square and back, by code', async () => {
    const map = await mountKeys({ keyboard: { preset: 'wasd' } });
    // The AZERTY key in the place of W sends "z".
    expect(hit(map, { key: 'e', code: 'KeyE' })).toBe(true);
    expect(map.getView().zoom).toBeCloseTo(1.5);
    expect(hit(map, { key: 'z', code: 'KeyW' })).toBe(true);
    map.interactions = {};
    expect(hit(map, { key: 'z', code: 'KeyW' })).toBe(false);
  });

  it('refuses reserved keys and reports a replaced one', async () => {
    const map = await mountKeys({});
    const seen = getEvents(map, 'war-keybinding-conflict');
    map.interactions.keyboard.addBinding({
      key: 'w',
      ctrlKey: true,
      action: 'zoomIn',
    });
    await map.updateComplete;
    await vi.waitFor(() => expect(seen).toHaveLength(1));
    expect(seen[0]!['reason']).toBe('reserved');
    expect(hit(map, { key: 'w', ctrlKey: true })).toBe(false);
    map.interactions.keyboard.addBinding({ key: '0', action: 'zoomIn' });
    await map.updateComplete;
    await vi.waitFor(() =>
      expect(seen.map((item) => item['reason'])).toContain('duplicate'),
    );
  });

  it('runs an action of the application, which may let the key through', async () => {
    const run = vi.fn(
      (_: HTMLElement, event: KeyboardEvent) => !event.shiftKey,
    );
    const map = await mountKeys({
      keyboard: {
        bindings: [{ key: 'g', action: 'go' }],
        actions: { go: run },
      },
    });
    expect(hit(map, { key: 'g' })).toBe(true);
    expect(hit(map, { key: 'g', shiftKey: true })).toBe(false);
    expect(run.mock.calls[0]![0]).toBe(map);
  });

  it('gives back a copy that is plain JSON, without the removed keys', async () => {
    const map = await mountKeys({});
    map.interactions.keyboard.removeBinding({ action: 'panLeft' });
    await map.updateComplete;
    const list = map.interactions.keyboard.getBindings();
    expect(list.map((item) => item.action)).not.toContain('panLeft');
    expect(JSON.parse(JSON.stringify(list))).toEqual(list);
    list[0]!.action = 'changed';
    expect(map.interactions.keyboard.getBindings()[0]!.action).not.toBe(
      'changed',
    );
  });

  it('writes the legend and the description from the keys in effect', async () => {
    const map = await mountKeys({
      keyboard: {
        legend: true,
        bindings: [{ key: 'g', action: 'zoomIn' }],
      },
    });
    expect(find(map, '.keys').textContent).toContain('+ = G');
    expect(find(map, '#help').textContent).toContain('G: Zoom in');
    const toggle = find<HTMLInputElement>(map, '.keys input');
    toggle.checked = false;
    toggle.dispatchEvent(new Event('change'));
    await map.updateComplete;
    expect(find(map, '.keys').textContent).not.toContain('+ = G');
    expect(hit(map, { key: 'g' })).toBe(false);
  });

  it('binds again a key that was removed', async () => {
    const map = await mountKeys({ keyboard: { preset: 'vim' } });
    map.interactions.keyboard.removeBinding({ key: 'h' });
    await map.updateComplete;
    expect(map.interactions.keyboard.getBindings()).not.toContainEqual(
      expect.objectContaining({ key: 'h' }),
    );
    map.interactions.keyboard.addBinding({ key: 'h', action: 'zoomIn' });
    await map.updateComplete;
    expect(hit(map, { key: 'h' })).toBe(true);
    expect(map.getView().zoom).toBeCloseTo(1.5);
    map.interactions.keyboard.removeBinding({ action: 'zoomIn' });
    await map.updateComplete;
    expect(hit(map, { key: 'h' })).toBe(false);
  });

  it('works with every binding removed', async () => {
    const map = await mountKeys({
      keyboard: {
        removed: [
          'panLeft',
          'panRight',
          'panUp',
          'panDown',
          'zoomIn',
          'zoomOut',
          'reset',
          'back',
          'dismiss',
          'activate',
        ].map((action) => ({ action })),
      },
    });
    expect(hit(map, { key: '+' })).toBe(false);
    expect(find(map, '#help').textContent).toContain('no keyboard shortcuts');
  });
});
