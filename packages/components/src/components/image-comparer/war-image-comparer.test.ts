import { afterEach, expect, it } from 'vitest';
import './war-image-comparer.js';
import { diffPixels } from './image-diff.js';

afterEach(() => document.body.replaceChildren());

it('finds the changed region and honours ignored areas', () => {
  const a = new Uint8ClampedArray(32 * 16 * 4);
  const b = a.slice();
  b[(2 * 32 + 3) * 4] = 255;
  const result = diffPixels(a, b, 32, 16);
  expect(result.changed).toBe(1);
  expect(result.passed).toBe(false);
  expect(result.regions).toEqual([{ x: 0, y: 0, width: 8, height: 8 }]);
  const ignored = diffPixels(a, b, 32, 16, {
    ignore: [{ x: 0, y: 0, width: 8, height: 8 }],
  });
  expect(ignored.score).toBe(100);
});

it('moves with the keyboard within limits and snaps', async () => {
  const comparer = document.createElement('war-image-comparer');
  comparer.beforeSrc = 'a.png';
  comparer.afterSrc = 'b.png';
  comparer.max = 90;
  comparer.snap = '75';
  document.body.append(comparer);
  await comparer.updateComplete;
  const divider = comparer.shadowRoot!.querySelector('[role=slider]')!;
  divider.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'End', bubbles: true }),
  );
  expect(comparer.position).toBe(90);
  comparer.setPosition(73);
  expect(comparer.position).toBe(75);
});

type Tester = {
  loadPixels(src: string, w: number, h: number): Promise<Uint8ClampedArray>;
};
const mount = async (props: Record<string, unknown> = {}) => {
  const comparer = document.createElement('war-image-comparer');
  comparer.beforeSrc = 'a.png';
  comparer.afterSrc = 'b.png';
  Object.assign(comparer, props);
  document.body.append(comparer);
  await comparer.updateComplete;
  return comparer;
};
const root = (c: HTMLElement) => c.shadowRoot!;
/** Fake pixel source: draws a scene so no canvas is needed. */
const feed = (
  c: unknown,
  make: (src: string, w: number, h: number) => Uint8ClampedArray,
) => {
  (c as Tester).loadPixels = (src, w, h) => Promise.resolve(make(src, w, h));
};
const rects = (w: number, h: number, shift = 0): Uint8ClampedArray => {
  const out = new Uint8ClampedArray(w * h * 4).fill(30);
  const boxes = [
    [8, 6, 20, 14, 230],
    [40, 24, 24, 16, 170],
    [20, 30, 14, 10, 110],
  ];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      for (const [bx, by, bw, bh, v] of boxes)
        if (
          x - shift >= bx! &&
          x - shift < bx! + bw! &&
          y >= by! &&
          y < by! + bh!
        ) {
          const i = (y * w + x) * 4;
          out[i] = out[i + 1] = out[i + 2] = v!;
        }
  for (let i = 3; i < out.length; i += 4) out[i] = 255;
  return out;
};

it('IMAGE-A02-F05 aligns the second image, reports confidence and can undo', async () => {
  const c = await mount();
  feed(c, (src, w, h) => rects(w, h, src === 'b.png' ? 3 : 0));
  const found = await c.autoAlign();
  expect(found!.confidence).toBeGreaterThan(0.5);
  expect(c.offsetX).not.toBe(0);
  expect(root(c).querySelector('[part="alignment"]')!.textContent).toContain(
    'percent',
  );
  c.undoAlign();
  await c.updateComplete;
  expect(c.offsetX).toBe(0);
  expect(c.scale).toBe(1);
  expect(root(c).querySelector('[part="alignment"]')).toBeNull();
});

it('IMAGE-A02-F06 shows a placeholder per side until the image loads, without a size change', async () => {
  const c = await mount({
    placeholder: ['#9', '99'].join(''),
    afterPlaceholder: 'data:image/gif;base64,R0lGOD',
  });
  expect(
    root(c).querySelectorAll('[part="placeholder"]').length,
  ).toBeGreaterThan(0);
  expect(c.loadState).toEqual({ before: true, after: true });
  const events: string[] = [];
  c.addEventListener('war-load', (e) =>
    events.push((e as CustomEvent<{ side: string }>).detail.side),
  );
  root(c)
    .querySelector<HTMLImageElement>('img[part="before"]')!
    .dispatchEvent(new Event('load'));
  await c.updateComplete;
  expect(c.loadState.before).toBe(false);
  expect(events).toEqual(['before']);
  expect(
    root(c).querySelector('img[part="before"]')!.getAttribute('style'),
  ).not.toContain('opacity: 0');
});

it('IMAGE-A02-F08 keeps orientation by default, can ignore it, and lists metadata', async () => {
  const c = await mount({ showMetadata: true });
  const img = () =>
    root(c).querySelector<HTMLImageElement>('img[part="before"]')!;
  expect(img().style.imageOrientation).toBe('from-image');
  c.respectOrientation = false;
  await c.updateComplete;
  expect(img().style.imageOrientation).toBe('none');
  c.readMetadata = (side) =>
    Promise.resolve({
      width: side === 'before' ? 10 : 20,
      format: 'image/png',
    });
  (c as unknown as { metadata: unknown }).metadata = null;
  await (c as unknown as { loadMetadata(): Promise<void> }).loadMetadata();
  await c.updateComplete;
  const text = root(c).querySelector('[part="metadata"]')!.textContent;
  expect(text).toContain('image/png');
  expect(root(c).querySelectorAll('[part="metadata"] dl')).toHaveLength(2);
});

it('IMAGE-A02-F09 draws tiles for both sides with one shared zoom', async () => {
  const source = {
    width: 8192,
    height: 4096,
    tileSize: 256,
    url: (l: number, x: number, y: number) => `t/${l}/${x}/${y}`,
  };
  const c = await mount({
    beforeTiles: source,
    afterTiles: {
      ...source,
      url: (l: number, x: number, y: number) => `u/${l}/${x}/${y}`,
    },
  });
  await c.updateComplete;
  const count = (side: string) =>
    root(c).querySelectorAll(`[part="tiles-${side}"] img`).length;
  expect(count('before')).toBeGreaterThan(0);
  expect(count('after')).toBeGreaterThan(0);
  c.setView({ zoom: 16 });
  await c.updateComplete;
  await c.updateComplete;
  const levels = (side: string) =>
    [
      ...root(c).querySelectorAll<HTMLImageElement>(
        `[part="tiles-${side}"] img`,
      ),
    ].map((i) => i.dataset['level']);
  expect(levels('before').includes('0')).toBe(true);
  expect(levels('after').includes('0')).toBe(true);
  expect(count('before')).toBeLessThanOrEqual(96);
});

it('IMAGE-A04-F11 shows histograms of both sides and samples colour under the pointer', async () => {
  const c = await mount({ showHistogram: true, sampleColor: true });
  feed(c, (src, w, h) => {
    const out = new Uint8ClampedArray(w * h * 4).fill(
      src === 'a.png' ? 40 : 200,
    );
    for (let i = 3; i < out.length; i += 4) out[i] = 255;
    return out;
  });
  const bins = await c.histogramOf('before', 4);
  expect(bins[0]).toBeGreaterThan(0);
  expect(bins[3]).toBe(0);
  const colors = await c.sampleAt(0.5, 0.5);
  expect(colors).toEqual({ before: ['#2', '82828'].join(''), after: ['#c', '8c8c8'].join('') });
  c.showHistogram = false;
  c.showHistogram = true;
  await c.updateComplete;
  await new Promise((r) => setTimeout(r, 10));
  await c.updateComplete;
  expect(
    root(c).querySelectorAll('[part="histogram"] rect[data-side]').length,
  ).toBe(64);
  expect(root(c).querySelector('[part="sample"]')).not.toBeNull();
});

it('IMAGE-A05-F07 draws boxes for added and removed parts and diffs text', async () => {
  const c = await mount({
    beforeText: 'Total 10 USD',
    afterText: 'Total 12 USD paid',
  });
  feed(c, (src, w, h) => {
    const out = new Uint8ClampedArray(w * h * 4).fill(240);
    for (let i = 3; i < out.length; i += 4) out[i] = 255;
    const block = (x0: number, y0: number) => {
      for (let y = y0; y < y0 + 16; y++)
        for (let x = x0; x < x0 + 16; x++) {
          const v = (x + y) % 2 ? 20 : 120;
          const i = (y * w + x) * 4;
          out[i] = out[i + 1] = out[i + 2] = v;
        }
    };
    if (src === 'a.png') block(8, 8);
    else block(120, 80);
    return out;
  });
  c.detect = 'structural';
  await c.updateComplete;
  await new Promise((r) => setTimeout(r, 20));
  await c.updateComplete;
  const kinds = [
    ...root(c).querySelectorAll<HTMLElement>('[part="change"]'),
  ].map((n) => n.dataset['kind']);
  expect(kinds).toContain('moved');
  expect(
    root(c).querySelector('[part="text-diff"] ins')!.textContent,
  ).toContain('12');
  expect(
    root(c).querySelector('[part="text-diff"] del')!.textContent,
  ).toContain('10');
});

it('IMAGE-A06-F11 opens as a lightbox, closes on Escape and returns focus', async () => {
  const opener = document.createElement('button');
  document.body.append(opener);
  opener.focus();
  const c = await mount({ lightbox: true });
  c.openLightbox();
  await c.updateComplete;
  const dialog = root(c).querySelector('[role="dialog"]')!;
  expect(dialog.getAttribute('aria-modal')).toBe('true');
  expect(c.open).toBe(true);
  dialog.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
  );
  await c.updateComplete;
  expect(c.open).toBe(false);
  expect(root(c).querySelector('[role="dialog"]')).toBeNull();
  expect(document.activeElement).toBe(opener);
});

it('IMAGE-A06-F12 shows a server difference image and score and keeps the local diff', async () => {
  const c = await mount({
    mode: 'difference',
    diffSource: { image: 'diff.png', score: 97.5 },
  });
  expect(root(c).querySelector('img[part="diff"]')!.getAttribute('src')).toBe(
    'diff.png',
  );
  expect(root(c).querySelector('[part="server-score"]')!.textContent).toContain(
    '97.5',
  );
  feed(c, (_s, w, h) => new Uint8ClampedArray(w * h * 4));
  const local = await c.compare();
  expect(local!.score).toBe(100);
});

it('IMAGE-A10-F07 takes the first two img children as before and after', async () => {
  const c = document.createElement('war-image-comparer');
  c.innerHTML = '<img src="a.png" alt="Old"><img src="b.png" alt="New">';
  document.body.append(c);
  await c.updateComplete;
  expect([c.beforeSrc, c.afterSrc, c.beforeLabel]).toEqual([
    'a.png',
    'b.png',
    'Old',
  ]);
});

it('IMAGE-A10-F06 field: outside updates are quiet, user changes dirty it, reset restores', async () => {
  const { connectImageComparerField } = await import('./form-field.js');
  const c = await mount();
  const seen: number[] = [];
  const field = connectImageComparerField(c, { onChange: (p) => seen.push(p) });
  field.setValue(70);
  expect(seen).toEqual([]);
  expect(field.value).toBe(70);
  c.setPosition(20, 'key');
  expect(seen).toEqual([20]);
  expect(field.dirty).toBe(true);
  field.reset();
  expect(field.value).toBe(50);
  expect(field.dirty).toBe(false);
  field.disconnect();
});

it('IMAGE-A10-F12 test kit uses the slider role and fails clearly without one', async () => {
  const { warImageComparerTestKit: kit } =
    await import('./framework-test-kit.js');
  const c = await mount();
  await kit.setPosition(c, 30);
  expect(kit.read(c)).toMatchObject({ position: 30, mode: 'slider' });
  c.mode = 'side';
  await c.updateComplete;
  await expect(kit.setPosition(c, 10)).rejects.toThrow('no divider');
});

it('IMAGE-A11-F12 lists reference states and keeps diagnostics local and off by default', async () => {
  const c = await mount();
  const states = (
    c.constructor as typeof import('./war-image-comparer.js').WarImageComparer
  ).referenceStates;
  expect(Object.keys(states)).toContain('difference');
  expect(root(c).querySelector('[part="diagnostics"]')).toBeNull();
  expect(c.diagnostics().broken).toBe(0);
  c.diagnosticsPanel = true;
  await c.updateComplete;
  expect(
    root(c).querySelector('[part="diagnostics"] summary')!.textContent,
  ).toContain('local');
});
