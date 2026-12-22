import { afterEach, expect, it, vi } from 'vitest';
import { WarImageComparer } from './war-image-comparer.js';

const tick = () => new Promise((done) => setTimeout(done, 0));

/** Holds a feature back until the returned function is called. */
function holdFeature(name: 'analysis' | 'panels') {
  const feature = WarImageComparer.features![name]!;
  const real = feature.load.bind(feature);
  let release!: () => void;
  const gate = new Promise<void>((done) => (release = done));
  vi.spyOn(feature, 'load').mockImplementation(() => gate.then(real));
  return release;
}

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

it('keeps the pictures, and loads nothing twice, when panels arrive', async () => {
  const release = holdFeature('panels');
  const el = document.createElement('war-image-comparer');
  const read = vi.spyOn(el, 'readMetadata').mockResolvedValue({});
  el.showMetadata = true;
  el.pairs = [{ before: 'a.png', after: 'b.png' }];
  document.body.append(el);
  await vi.waitFor(() => expect(read).toHaveBeenCalledTimes(2));
  el.beforeSrc = 'mine.png';
  await vi.waitFor(() => expect(read).toHaveBeenCalledTimes(4));
  release();
  await el.updateComplete;
  await tick();
  expect(el.beforeSrc).toBe('mine.png');
  expect(read).toHaveBeenCalledTimes(4);
});

it('runs no second histogram or change detection when analysis arrives', async () => {
  const release = holdFeature('analysis');
  const el = document.createElement('war-image-comparer');
  const detect = vi.spyOn(el, 'detectChanges').mockResolvedValue([]);
  const histogram = vi.spyOn(el, 'histogramOf').mockResolvedValue([]);
  Object.assign(el, {
    beforeSrc: 'a.png',
    afterSrc: 'b.png',
    showHistogram: true,
    detect: 'structural',
  });
  document.body.append(el);
  await vi.waitFor(() => expect(histogram).toHaveBeenCalledTimes(2));
  release();
  await el.updateComplete;
  await tick();
  expect(histogram).toHaveBeenCalledTimes(2);
  expect(detect).toHaveBeenCalledTimes(1);
});
