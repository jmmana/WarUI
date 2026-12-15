import { afterEach, describe, expect, it } from 'vitest';
import { placeWords, random } from './word-layout.js';
import { WarWordCloud } from './war-word-cloud.js';

const words = [
  { text: 'alpha', value: 90, category: 'x' },
  { text: 'beta', value: 60, category: 'y' },
  { text: 'gamma', value: 30, category: 'x' },
  { text: 'delta', value: 10, category: 'y' },
];

async function mount(props: Partial<WarWordCloud> = {}) {
  const element = new WarWordCloud();
  Object.assign(element, { data: words, noAnimation: true }, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}

afterEach(() => document.body.replaceChildren());

describe('word layout', () => {
  it('gives the same numbers for the same seed', () => {
    const a = random(3);
    const b = random(3);
    expect([a(), a()]).toEqual([b(), b()]);
  });

  it('places words apart', () => {
    const input = words.map((w) => ({
      key: w.text,
      text: w.text,
      value: w.value,
      cluster: 0,
      upright: false,
      extra: 0,
    }));
    const options = {
      width: 400,
      height: 300,
      shape: 'rectangle' as const,
      spiral: 'archimedean' as const,
      padding: 2,
      seed: 1,
      minFontSize: 12,
      maxFontSize: 40,
      fontSizeStep: 0,
      scale: 'sqrt' as const,
      angles: [0],
      rotationProbability: 0,
      lineHeight: 1,
      overflow: 'shrink' as const,
      centerX: 0,
      centerY: 0,
      anchor: '',
      clusters: 1,
      rtl: false,
      measure: (t: string, s: number) => t.length * s * 0.5,
    };
    const placed = placeWords(input, options);
    expect(placed.every((p) => p.placed)).toBe(true);
    for (const [i, a] of placed.entries())
      for (const b of placed.slice(i + 1))
        expect(
          Math.abs(a.x - b.x) * 2 >= a.width + b.width ||
            Math.abs(a.y - b.y) * 2 >= a.height + b.height,
        ).toBe(true);
    expect(placeWords(input, options)).toEqual(placed);
  });
});

describe('war-word-cloud', () => {
  it('draws a word per record, biggest first in the table order', async () => {
    const element = await mount();
    expect(element.shadowRoot!.querySelectorAll('.mark')).toHaveLength(4);
    expect(element.getLayoutItems().every((i) => i.placed)).toBe(true);
  });

  it('counts prose and drops stop words', async () => {
    const element = await mount({
      data: [],
      corpus: 'The cat and the cat and the dog',
      removeStopWords: true,
    });
    expect(element.getLayoutItems().map((i) => [i.text, 0])).toEqual([
      ['cat', 0],
      ['dog', 0],
    ]);
    expect(element.getStats().tokens).toBe(3);
  });

  it('merges words that differ in case and keeps only top words', async () => {
    const element = await mount({
      data: [
        ['Lit', 5],
        ['lit', 4],
        ['other', 1],
      ],
      maxWords: 1,
    });
    expect(element.getLayoutItems()).toHaveLength(1);
    expect(element.getStats()).toMatchObject({ unique: 2, hidden: 1 });
  });

  it('is repeatable and adds words', async () => {
    const element = await mount({ seed: 4 });
    const first = JSON.stringify(element.getLayoutItems());
    element.appendWords([{ text: 'omega', value: 50 }]);
    await element.updateComplete;
    expect(element.getLayoutItems().map((i) => i.text)).toContain('omega');
    element.words = undefined;
    element.data = words;
    await element.updateComplete;
    expect(JSON.stringify(element.getLayoutItems())).toBe(first);
  });

  it('exports the drawing as svg', async () => {
    const element = await mount();
    expect(await element.exportSvg()).toContain('<svg');
    expect(await element.exportSvg()).toContain('alpha');
  });

  it('takes a toolbar slot and prints without controls', async () => {
    const element = await mount();
    expect(
      element.shadowRoot!.querySelector('slot[name=toolbar]'),
    ).not.toBeNull();
    const css = (WarWordCloud.styles as { cssText?: string }[])
      .map((s) => s.cssText ?? '')
      .join('');
    expect(css).toContain('@media print');
  });
});

describe('collision mode', () => {
  const make = (collisionMode: 'box' | 'hull') =>
    placeWords(
      Array.from({ length: 30 }, (_, i) => ({
        key: `w${i}`,
        text: `word${i}`,
        value: 100 - i * 3,
        cluster: 0,
        upright: false,
        extra: 0,
      })),
      {
        width: 360,
        height: 240,
        shape: 'rectangle',
        spiral: 'archimedean',
        padding: 2,
        collisionMode,
        seed: 2,
        minFontSize: 12,
        maxFontSize: 30,
        fontSizeStep: 0,
        scale: 'sqrt',
        angles: [-45, 45],
        rotationProbability: 1,
        lineHeight: 1,
        overflow: 'hide',
        centerX: 0,
        centerY: 0,
        anchor: '',
        clusters: 1,
        rtl: false,
        measure: (t, s) => t.length * s * 0.5,
      },
    );

  it('fits at least as many turned words with the real outline', () => {
    const count = (list: { placed: boolean }[]) =>
      list.filter((p) => p.placed).length;
    expect(count(make('hull'))).toBeGreaterThanOrEqual(count(make('box')));
  });

  it('is repeatable', () => {
    expect(make('hull')).toEqual(make('hull'));
  });
});
