import { afterEach, expect, it, vi } from 'vitest';
import { WarImageViewer } from './war-image-viewer.js';

const tick = () => new Promise((done) => setTimeout(done, 0));

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

it('reads the metadata once when the info panel arrives', async () => {
  const feature = WarImageViewer.features!.panels!;
  const real = feature.load.bind(feature);
  let release!: () => void;
  const gate = new Promise<void>((done) => (release = done));
  vi.spyOn(feature, 'load').mockImplementation(() => gate.then(real));
  const el = document.createElement('war-image-viewer');
  const read = vi.spyOn(el, 'readMetadata').mockResolvedValue({});
  el.metadataFields = 'format';
  el.items = [{ src: 'a.png', alt: 'A' }];
  document.body.append(el);
  await vi.waitFor(() => expect(read).toHaveBeenCalled());
  await tick();
  expect(read).toHaveBeenCalledTimes(1);
  release();
  await el.updateComplete;
  await tick();
  expect(read).toHaveBeenCalledTimes(1);
});
