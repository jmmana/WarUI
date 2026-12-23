// @vitest-environment node
import { expect, it } from 'vitest';
import '../../ssr.js';
import './war-clock.js';
import { renderToString } from '../../test-support/ssr-test.js';

it('renders the day or night title on a server', async () => {
  // A server writes a reading only for a clock that reads alike everywhere.
  const markup = await renderToString({
    tag: 'war-clock',
    attributes: {
      value: '2026-03-10T12:00:00Z',
      'time-zone': 'Asia/Tokyo',
      'hour-cycle': 'h23',
      lang: 'en',
      'show-day-night': true,
    },
  });
  expect(markup).toContain('data-period="night"');
  expect(markup).toMatch(/<title>[^<]+<\/title>/);
});
