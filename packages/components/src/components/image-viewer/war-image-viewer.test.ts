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
