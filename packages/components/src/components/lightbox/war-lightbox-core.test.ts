import { afterEach, expect, it, vi } from 'vitest';
import { WarLightbox } from './war-lightbox.js';

const loads = () =>
  Object.fromEntries(
    Object.entries(WarLightbox.features).map(([name, feature]) => [
      name,
      vi.spyOn(feature, 'load'),
    ]),
  );

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

it('renders and opens the core with no feature loaded', async () => {
  const spies = loads();
  const lightbox = new WarLightbox();
  lightbox.items = [
    { src: '/a.png', title: 'A' },
    { src: '/b.png', title: 'B' },
  ];
  document.body.append(lightbox);
  await lightbox.updateComplete;
  lightbox.open(0);
  await lightbox.updateComplete;
  const root = lightbox.shadowRoot!;
  expect(lightbox.opened).toBe(true);
  expect(root.querySelector('dialog')?.open).toBe(true);
  expect(root.querySelector('[part="media"]')).not.toBeNull();
  expect(root.querySelector('[part="thumbnails"]')).toBeNull();
  expect(root.querySelector('[part="info"]')).toBeNull();
  lightbox.close();
  await lightbox.updateComplete;
  expect(lightbox.opened).toBe(false);
  for (const spy of Object.values(spies)) expect(spy).not.toHaveBeenCalled();
});

it('loads only the feature whose property is set', async () => {
  const spies = loads();
  const lightbox = new WarLightbox();
  lightbox.items = [
    { src: '/a.png', title: 'A' },
    { src: '/b.png', title: 'B' },
  ];
  lightbox.thumbnails = true;
  document.body.append(lightbox);
  await lightbox.updateComplete;
  lightbox.open(0);
  await lightbox.updateComplete;
  expect(
    lightbox.shadowRoot!.querySelector('[part="thumbnails"]'),
  ).not.toBeNull();
  expect(spies['thumbnails']).toHaveBeenCalledOnce();
  for (const [name, spy] of Object.entries(spies))
    if (name !== 'thumbnails') expect(spy).not.toHaveBeenCalled();
});
