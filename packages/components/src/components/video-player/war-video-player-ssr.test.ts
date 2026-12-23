// @vitest-environment node
import { expect, it } from 'vitest';
import '../../ssr.js';
import './full.js';
import { renderToString, shadowMarkup } from '../../test-support/ssr-test.js';

it('renders the frame and the video in Node without browser globals', async () => {
  expect(typeof window).toBe('undefined');
  const markup = await renderToString({
    tag: 'war-video-player',
    attributes: { poster: 'poster.jpg', label: 'Tour', preload: 'none' },
    properties: { sources: [{ src: 'a.webm' }] },
  });
  const shadow = shadowMarkup(markup);
  expect(shadow).toContain('aria-label="Tour"');
  expect(shadow).toContain('poster="poster.jpg"');
  expect(shadow).not.toContain('a.webm');
});
