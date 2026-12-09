import { afterEach, expect, it } from 'vitest';
import './war-image-viewer.js';

afterEach(() => document.body.replaceChildren());

it('navigates, zooms within limits and filters marked images', async () => {
  const viewer = document.createElement('war-image-viewer');
  viewer.items = [
    { src: 'a.png', alt: 'Alpha' },
    { src: 'b.png', alt: 'Beta' },
  ];
  document.body.append(viewer);
  await viewer.updateComplete;
  expect(viewer.next()).toBe(true);
  expect(viewer.next()).toBe(false);
  viewer.setView({ zoom: 100 });
  expect(viewer.zoom).toBe(8);
  viewer.zoomBy(-1);
  expect(viewer.zoom).toBe(6);
  viewer.mark({ deleted: true });
  await viewer.updateComplete;
  expect(viewer.shown).toHaveLength(1);
  expect(viewer.current?.alt).toBe('Alpha');
});

const mount = async (props: Record<string, unknown> = {}) => {
  const viewer = document.createElement('war-image-viewer');
  viewer.items = [
    { src: 'a.png', alt: 'Alpha', caption: 'First' },
    { src: 'b.png', alt: 'Beta' },
  ];
  Object.assign(viewer, props);
  document.body.append(viewer);
  await viewer.updateComplete;
  return viewer;
};
const root = (v: HTMLElement) => v.shadowRoot!;

it('IMAG2-A01-F03 shows photos upright by default and raw when asked', async () => {
  const viewer = await mount();
  const img = () =>
    root(viewer).querySelector<HTMLImageElement>('.picture > img')!;
  expect(img().style.imageOrientation).toBe('from-image');
  viewer.respectOrientation = false;
  await viewer.updateComplete;
  expect(img().style.imageOrientation).toBe('none');
});

it('IMAG2-A05-F06 permissions turn tools off, are described and shown', async () => {
  const viewer = await mount({
    tools: 'download share print',
    permissions: { download: false },
    shareInfo: { url: 'https://example.test/s/1', expires: '2000-01-01' },
  });
  const tool = (n: string) =>
    root(viewer).querySelector<HTMLButtonElement>(`[data-tool="${n}"]`)!;
  expect(tool('download').disabled).toBe(true);
  expect(tool('download').getAttribute('aria-describedby')).toBe(
    'permission-note',
  );
  expect(tool('share').disabled).toBe(false);
  const note = root(viewer).querySelector('[part="permissions"]')!;
  expect(note.textContent).toContain('download');
  expect(note.textContent).toContain('expired');
  let ran = false;
  viewer.addEventListener('war-action', () => (ran = true));
  viewer.download();
  expect(ran).toBe(false);
  viewer.permissions = { download: true };
  await viewer.updateComplete;
  expect(tool('download').disabled).toBe(false);
});

it('IMAG2-A06-F05 lists configured metadata and hides private fields', async () => {
  const viewer = await mount({ metadataFields: 'format camera location' });
  viewer.readMetadata = () =>
    Promise.resolve({
      format: 'image/jpeg',
      camera: 'Acme',
      location: '1, 2',
      width: 5,
    });
  viewer.metadata = null;
  await (viewer as unknown as { loadMetadata(): Promise<void> }).loadMetadata();
  await viewer.updateComplete;
  const text = () =>
    root(viewer).querySelector('[part="metadata"]')!.textContent!;
  expect(text()).toContain('Acme');
  expect(text()).toContain('1, 2');
  expect(text()).not.toContain('width');
  viewer.hidePrivate = true;
  await (viewer as unknown as { loadMetadata(): Promise<void> }).loadMetadata();
  await viewer.updateComplete;
  expect(text()).not.toContain('Acme');
  expect(text()).toContain('image/jpeg');
});

it('IMAG2-A06-F08 draws only the tiles of the visible area and a base level', async () => {
  const viewer = await mount({
    tiles: {
      width: 8192,
      height: 4096,
      tileSize: 256,
      url: (l: number, x: number, y: number) => `t/${l}/${x}/${y}.png`,
    },
    maxZoom: 64,
  });
  const urls = () =>
    [...root(viewer).querySelectorAll<HTMLImageElement>('.tiles img')].map(
      (i) => i.getAttribute('src'),
    );
  expect(urls().length).toBeGreaterThan(0);
  expect(urls().length).toBeLessThan(96);
  viewer.setView({ zoom: 32 });
  await viewer.updateComplete;
  await viewer.updateComplete;
  const deep = root(viewer).querySelectorAll<HTMLImageElement>('.tiles img');
  expect(deep.length).toBeLessThanOrEqual(96);
  expect([...deep].some((i) => i.dataset['level'] === '0')).toBe(true);
});

it('IMAG2-A06-F04 shows an editor form that saves a new image through editImage', async () => {
  const viewer = await mount({ editor: true });
  const form = root(viewer).querySelector('[part="editor"]')!;
  expect(form.querySelector('button[type="submit"]')).not.toBeNull();
  expect(form.querySelector('input[type="range"]')!.getAttribute('min')).toBe(
    '-15',
  );
  viewer.permissions = { edit: false };
  await viewer.updateComplete;
  expect(root(viewer).querySelector('[part="editor"]')).toBeNull();
  expect(await viewer.editImage()).toBeNull();
});

it('IMAG2-A02-F12 shows the inspector and the pixel grid only at high zoom', async () => {
  const viewer = await mount({ inspector: true, pixelGrid: true });
  expect(
    root(viewer).querySelector('[part="inspector"]')!.textContent,
  ).toContain('pointer');
  expect(root(viewer).querySelector('.pixel-grid')).toBeNull();
  viewer.setView({ zoom: 6 });
  await viewer.updateComplete;
  expect(root(viewer).querySelector('.pixel-grid')).not.toBeNull();
});

it('IMAG2-A05-F11 exports captions in the chosen layout', async () => {
  const viewer = await mount();
  let event = '';
  viewer.addEventListener(
    'war-export',
    (e) => (event = JSON.stringify((e as CustomEvent).detail)),
  );
  const html = viewer.exportSlides('two-up');
  expect(html).toContain('First');
  expect(html).toContain('repeat(2,1fr)');
  expect(event).toContain('two-up');
});

it('IMAG2-A11-F12 lists reference states and keeps diagnostics local and off by default', async () => {
  const viewer = await mount();
  expect(
    Object.keys(
      (
        viewer.constructor as typeof import('./war-image-viewer.js').WarImageViewer
      ).referenceStates,
    ),
  ).toContain('view only');
  expect(root(viewer).querySelector('[part="diagnostics"]')).toBeNull();
  expect(viewer.diagnostics()).toMatchObject({ images: 2, broken: 0 });
  viewer.diagnosticsPanel = true;
  await viewer.updateComplete;
  expect(
    root(viewer).querySelector('[part="diagnostics"] summary')!.textContent,
  ).toContain('local');
});

it('IMAG2-A10-F07 takes plain img children of server markup as its items', async () => {
  const viewer = document.createElement('war-image-viewer');
  viewer.innerHTML =
    '<img src="a.png" alt="Alpha" data-caption="First"><img src="b.png" alt="Beta">';
  document.body.append(viewer);
  await viewer.updateComplete;
  expect(viewer.shown.map((i) => i.alt)).toEqual(['Alpha', 'Beta']);
  expect(viewer.current?.caption).toBe('First');
});

it('IMAG2-A10-F12 test kit sets items, presses tools and reads state', async () => {
  const { warImageViewerTestKit: kit } =
    await import('./framework-test-kit.js');
  const viewer = document.createElement('war-image-viewer');
  document.body.append(viewer);
  await kit.setItems(viewer, [
    { src: 'a.png', alt: 'Alpha' },
    { src: 'b.png', alt: 'Beta' },
  ]);
  await kit.press(viewer, 'next');
  expect(kit.read(viewer)).toMatchObject({
    position: 2,
    count: 2,
    alt: 'Beta',
  });
  await expect(kit.press(viewer, 'nope')).rejects.toThrow('No tool');
  viewer.permissions = { download: false };
  viewer.tools = 'download';
  await viewer.updateComplete;
  await expect(kit.press(viewer, 'download')).rejects.toThrow('off');
});

it('IMAG2-A10-F06 field: external updates are quiet, user changes are dirty, reset clears', async () => {
  const { connectImageViewerField } = await import('./form-field.js');
  const viewer = await mount();
  const seen: number[] = [];
  const field = connectImageViewerField(viewer, {
    onChange: (i) => seen.push(i),
  });
  field.setValue(1);
  await viewer.updateComplete;
  expect(seen).toEqual([]);
  expect(field.value).toBe(1);
  expect(field.dirty).toBe(false);
  viewer.go(0);
  expect(seen).toEqual([0]);
  expect(field.dirty).toBe(true);
  field.reset();
  expect(field.dirty).toBe(false);
  field.disconnect();
  viewer.go(1);
  expect(seen).toEqual([0]);
});
