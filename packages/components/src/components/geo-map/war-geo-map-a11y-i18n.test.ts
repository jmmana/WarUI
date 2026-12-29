/// <reference types="vite/client" />
import { en } from '@warlockcode/warui-core/i18n/messages/geo-map';
import { en as navigation } from '@warlockcode/warui-core/i18n/messages/geo-map-navigation';
import { registeredMessage } from '@warlockcode/warui-core/i18n/registry';
import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-geo-map.js';
import './locales/es.js';
import './geo-map-messages-de.js';
import './geo-map-messages-ar.js';
import './geo-map-messages-ja.js';
import type { WarGeoMap } from './war-geo-map.js';

const square = (id: string, west: number) => ({
  type: 'Feature',
  id,
  properties: { name: id },
  geometry: {
    type: 'Polygon',
    coordinates: [
      [
        [west, 0],
        [west + 10, 0],
        [west + 10, 10],
        [west, 10],
        [west, 0],
      ],
    ],
  },
});
const regions = {
  type: 'FeatureCollection',
  features: [square('A', 0), square('B', 12)],
} as never;

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('lang');
});

const settle = async (map: WarGeoMap) => {
  for (let turn = 0; turn < 4; turn++) {
    await new Promise((done) => setTimeout(done, 30));
    await map.updateComplete;
  }
};
async function make(props: Partial<WarGeoMap> = {}) {
  const map = document.createElement('war-geo-map');
  Object.assign(map, { regions, ...props });
  document.body.append(map);
  await settle(map);
  return map;
}
const find = (map: WarGeoMap, selector: string) =>
  map.shadowRoot!.querySelector<HTMLElement>(selector)!;
const name = (map: WarGeoMap, part: string) =>
  find(map, `[part="${part}"]`).getAttribute('aria-label');

it('switches every accessible name without a new element', async () => {
  document.documentElement.lang = 'en';
  const map = await make({ locale: 'en-US' });
  expect(name(map, 'zoom-in')).toBe('Zoom in');
  expect(find(map, '[part="chart"]').hasAttribute('lang')).toBe(false);
  map.locale = 'de-DE';
  await settle(map);
  expect(name(map, 'zoom-in')).toBe('Vergrößern');
  expect(find(map, '#help').textContent).toContain('Pfeiltasten');
  expect(find(map, '[part="chart"]').lang).toBe('de-DE');
  map.locale = 'ar-EG';
  await settle(map);
  expect(name(map, 'zoom-in')).toBe('تكبير');
  expect(find(map, '[part="chart"]').getAttribute('dir')).toBe('rtl');
  expect(find(map, '.region').getAttribute('aria-label')).toContain(
    'لا توجد بيانات',
  );
  map.locale = 'ja-JP';
  await settle(map);
  expect(name(map, 'zoom-in')).toBe('拡大');
  expect(find(map, '[part="chart"]').hasAttribute('dir')).toBe(false);
});

it('prefers the host texts and reports each missing one once', async () => {
  const missing = vi.fn();
  const map = await make({
    locale: 'fr-FR',
    a11yMessages: { geoMapZoomIn: 'Agrandir' },
    onMissingTranslation: missing,
  });
  map.requestUpdate();
  await settle(map);
  expect(name(map, 'zoom-in')).toBe('Agrandir');
  expect(name(map, 'zoom-out')).toBe('Zoom out');
  const keys = missing.mock.calls.map(([key]) => String(key));
  expect(keys).toContain('geoMapZoomOut');
  expect(keys).not.toContain('geoMapZoomIn');
  expect(new Set(keys).size).toBe(keys.length);
  expect(missing.mock.calls[0]?.[1]).toBe('fr-FR');
});

it('announces the width in the units and words asked for', async () => {
  const said = async (props: Partial<WarGeoMap>) => {
    const map = await make({
      a11y: { announcements: { apiMoves: true, debounceMs: 0 } },
      ...props,
    });
    map.zoomIn();
    await settle(map);
    return find(map, '[role="status"]').textContent.trim();
  };
  expect(await said({ locale: 'en-US', unitSystem: 'auto' })).toContain(
    'miles across',
  );
  expect(await said({ locale: 'en-GB', unitSystem: 'auto' })).toContain(
    'miles across',
  );
  expect(await said({ locale: 'en-CA', unitSystem: 'auto' })).toContain(
    'kilometres across',
  );
  expect(await said({ locale: 'es-CO', unitSystem: 'auto' })).toContain(
    'kilómetros',
  );
  expect(await said({ locale: 'en-US', unitSystem: 'metric' })).toContain(
    'kilometers across',
  );
  expect(await said({ locale: 'de-DE', unitSystem: 'imperial' })).toMatch(
    /Meilen breit/,
  );
  expect(await said({ locale: 'en-US' })).not.toContain('across');
  expect(
    await said({ formatAnnouncement: (text) => `Map: ${text}` }),
  ).toMatch(/^Map: Zoom/);
});

it('does not repeat an announcement in the old language', async () => {
  const map = await make({ locale: 'en-US' });
  map.zoomIn();
  await settle(map);
  expect(find(map, '[role="status"]').textContent).toContain('Zoom');
  map.locale = 'ja-JP';
  await settle(map);
  expect(find(map, '[role="status"]').textContent.trim()).toBe('');
});

describe('toolbar arrows', () => {
  const press = async (dir: string, key: string, mirror: boolean) => {
    const map = document.createElement('war-geo-map');
    map.style.direction = dir;
    Object.assign(map, { regions, mirrorToolbarKeys: mirror });
    document.body.append(map);
    await settle(map);
    map.zoomIn();
    await settle(map);
    find(map, '[part="toolbar"]').style.direction = dir;
    const from = find(map, '[part="zoom-out"]');
    from.focus();
    from.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    return map.shadowRoot!.activeElement?.getAttribute('part') ?? '';
  };

  it('follows what is seen in right to left, unless turned off', async () => {
    expect(await press('ltr', 'ArrowRight', true)).toBe('reset');
    expect(await press('rtl', 'ArrowRight', true)).toBe('zoom-in');
    expect(await press('rtl', 'ArrowRight', false)).toBe('reset');
    expect(await press('ltr', 'Home', true)).toBe('zoom-in');
    expect(await press('ltr', 'End', true)).toBe('reset');
  });
});

it('pans the map the same way in every direction of text', async () => {
  const pan = async (locale: string) => {
    const map = await make({ locale });
    map.zoomIn();
    await settle(map);
    const before = map.getView().x;
    find(map, '[part="svg"]').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    await settle(map);
    return Math.sign(map.getView().x - before);
  };
  expect(await pan('ar-EG')).toBe(await pan('en-US'));
});

describe('catalogues', () => {
  const english = { ...en, ...navigation };
  const catalogues = ['es', 'de', 'ar', 'ja'];

  it.each(catalogues)('%s has every key and its plural forms', (locale) => {
    const rules = new Intl.PluralRules(locale);
    const forms = new Set(
      Array.from({ length: 200 }, (_, count) => rules.select(count)),
    );
    for (const [key, source] of Object.entries(english)) {
      const message = registeredMessage(key, locale);
      expect(message, key).toBeDefined();
      if (typeof source === 'string') continue;
      const { variants } = message as typeof en.geoMapCluster;
      // Spanish uses `many` only for compact millions; `other` covers it.
      for (const form of forms)
        if (form !== 'many' || locale === 'ar')
          expect(Object.keys(variants), `${key} ${form}`).toContain(form);
    }
  });
});

it('writes no accessible text outside the catalogue', () => {
  const sources = import.meta.glob<string>(
    ['./*.ts', './features/*.ts', '!./*.test.ts', '!./geo-map-messages-*.ts'],
    { query: '?raw', import: 'default', eager: true },
  );
  const rules = [
    /\b(aria-label|aria-description|aria-roledescription|title|alt|placeholder)="(?!\$\{)[^"$]*\p{L}/u,
    /setAttribute\(\s*'(aria-label|title|alt)',\s*'[^']*\p{L}/u,
    /announcement\s*=\s*['`][^'`$]*\p{L}{2}/u,
    />\s*\p{Lu}\p{Ll}+( \p{L}+)*\s*<\//u,
  ];
  expect(Object.keys(sources).length).toBeGreaterThan(30);
  const found = Object.entries(sources).flatMap(([file, text]) =>
    rules.flatMap((rule) => {
      const match = rule.exec(text);
      return match ? [`${file}: ${match[0]}`] : [];
    }),
  );
  expect(found).toEqual([]);
});
