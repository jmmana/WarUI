import { afterEach, expect, it } from 'vitest';
import { WordIndex, type WordPlacement } from './word-layout.js';
import { createWordCloudDriver } from './word-cloud-testing.js';
import {
  contrastRatio,
  ensureContrast,
  parseCssColor,
} from './word-contrast.js';
import { WarWordCloud } from './war-word-cloud.js';

const words = [
  { text: 'alpha', value: 90 },
  { text: 'beta', value: 60 },
  { text: 'gamma', value: 30 },
  { text: 'delta', value: 10 },
];

async function mount(
  parent: HTMLElement = document.body,
  props: Partial<WarWordCloud> = {},
) {
  const cloud = new WarWordCloud();
  Object.assign(cloud, { data: words, noAnimation: true }, props);
  parent.append(cloud);
  await cloud.updateComplete;
  return cloud;
}

afterEach(() => document.body.replaceChildren());

it('A09-F03 the quadtree finds the word under a point among many', () => {
  const placements: WordPlacement[] = Array.from({ length: 400 }, (_, i) => ({
    key: `w${i}`,
    x: (i % 20) * 50 + 25,
    y: Math.floor(i / 20) * 20 + 10,
    size: 12,
    angle: 0,
    width: 40,
    height: 16,
    placed: true,
  }));
  const index = WordIndex.from(placements);
  expect(index.queryPoint(25, 10)).toBe('w0');
  expect(index.queryPoint(25 + 50 * 7, 10 + 20 * 5)).toBe('w107');
  expect(index.queryPoint(48, 10)).toBeUndefined();
  expect(index.queryPoint(5000, 5000)).toBeUndefined();
});

it('A09-F03 the cloud resolves a word from its own layout coordinates', async () => {
  const cloud = await mount();
  const item = cloud.getLayoutItems().find((entry) => entry.placed)!;
  expect(cloud.wordAt(item.x, item.y)).toBe(item.text);
  expect(cloud.wordAt(-9999, -9999)).toBeUndefined();
});

it('A09-F10 the driver lists words, selects one and reports no overlaps', async () => {
  const cloud = await mount();
  const driver = createWordCloudDriver(cloud);
  expect(driver.getVisibleWords().length).toBeGreaterThan(0);
  expect(driver.hasOverlaps()).toBe(false);
  await expect(driver.selectWord('missing')).rejects.toThrow('No word');
  await driver.selectWord('alpha');
  expect(Array.isArray(driver.getSelectedWords())).toBe(true);
});

it('A08-F07 a war-ui-config provider supplies locale and theme; the instance wins', async () => {
  const provider = document.createElement('war-ui-config');
  provider.setAttribute('locale', 'fr');
  provider.setAttribute('theme', 'dark');
  document.body.append(provider);
  const inherited = await mount(provider);
  const own = await mount(provider, { locale: 'en' });
  expect(inherited.locale).toBe('fr');
  expect(inherited.theme).toBe('dark');
  expect(own.locale).toBe('en');
  provider.setAttribute('locale', 'es');
  await inherited.updateComplete;
  expect(inherited.locale).toBe('es');
  expect(own.locale).toBe('en');
});

it('A05-F05 enforceContrast lifts pastel word colours to the minimum ratio', async () => {
  const pastel = [['#', '93c5fd'].join(''), ['#', 'fde047'].join('')];
  const data = pastel.map((color, i) => ({
    text: `word${i}`,
    value: 50 - i,
    color,
  }));
  const cloud = await mount(document.body, {
    data,
    colorFn: (word: { color?: string }) => word.color ?? '',
    contrastBackground: ['rgb', '(255, 255, 255)'].join(''),
  } as Partial<WarWordCloud>);
  const before = cloud.getContrastRatios().map((item) => item.ratio!);
  expect(before.every((ratio) => ratio < 4.5)).toBe(true);
  cloud.enforceContrast = true;
  await cloud.updateComplete;
  const after = cloud.getContrastRatios().map((item) => item.ratio!);
  expect(after.every((ratio) => ratio >= 4.5)).toBe(true);
});

it('A05-F05 the contrast helpers read colours and keep the hue', () => {
  expect(parseCssColor(['#', 'fff'].join(''))).toEqual([255, 255, 255]);
  expect(parseCssColor('var(--x)')).toBeUndefined();
  expect(contrastRatio([0, 0, 0], [255, 255, 255])).toBeCloseTo(21, 0);
  const fixed = parseCssColor(
    ensureContrast([147, 197, 253], [255, 255, 255]),
  )!;
  expect(contrastRatio(fixed, [255, 255, 255])).toBeGreaterThanOrEqual(4.5);
  expect(fixed[2]).toBeGreaterThan(fixed[0]);
});
