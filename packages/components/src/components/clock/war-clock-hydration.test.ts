// @vitest-environment happy-dom
import { expect, it, vi } from 'vitest';

// Hydrate support must be in place before anything evaluates lit-element.
await import('@lit-labs/ssr-client/lit-element-hydrate-support.js');
const { mountServerShadow } =
  await import('../../test-support/hydration-test.js');
const { LitElement } = await import('lit');
const prototype = LitElement.prototype as unknown as Record<string, unknown>;
const hydratingRoot = prototype['createRenderRoot'];
const { renderToString } = await import('../../test-support/ssr-test.js');
// The server renderer replaces this hook; the client side of the test needs it back.
prototype['createRenderRoot'] = hydratingRoot;
await import('./war-clock.js');

it('sends a placeholder from the server and fills it after hydration', async () => {
  const markup = await renderToString({
    tag: 'war-clock',
    attributes: { 'time-zone': 'Asia/Tokyo' },
  });
  expect(markup).toContain('--:--');
  const element = mountServerShadow(markup, 'war-clock');
  await vi.waitFor(() =>
    expect(element.shadowRoot!.querySelector('time[datetime]')).not.toBeNull(),
  );
  expect(element.shadowRoot!.querySelectorAll('time')).toHaveLength(1);
});

const FIXED = {
  value: '2026-03-09T23:00:00Z',
  'hour-cycle': 'h23',
  lang: 'en',
  'show-date': '',
  'show-difference': '',
};
const read = (root: string | ShadowRoot, part: string) => {
  const node =
    typeof root === 'string'
      ? new DOMParser()
          .parseFromString(
            root.replaceAll('shadowroot', 'data-shadowroot'),
            'text/html',
          )
          .querySelector('template')!.content
      : root;
  return [...node.querySelectorAll(`[part="${part}"]`)]
    .map((each) => each.textContent?.replace(/<!--.*?-->|\s+/g, ' ').trim())
    .join('|');
};

it('renders a fixed time on the server and hydrates it unchanged', async () => {
  const markup = await renderToString({
    tag: 'war-clock',
    attributes: { ...FIXED, 'time-zone': 'Asia/Tokyo' },
  });
  expect(markup).not.toContain('--:--');
  expect(read(markup, 'date')).toBe('Tue, Mar 10');
  expect(read(markup, 'difference')).toBe('');
  const element = mountServerShadow(markup, 'war-clock');
  const time = element.shadowRoot!.querySelector('time')!;
  expect(time.getAttribute('datetime')).toBe('2026-03-10T08:00:00+09:00');
  await vi.waitFor(() =>
    expect(read(element.shadowRoot!, 'difference')).not.toBe(''),
  );
  expect(element.shadowRoot!.querySelector('time')).toBe(time);
  expect(element.shadowRoot!.querySelectorAll('time')).toHaveLength(1);
  expect(time.textContent.replace(/<!--.*?-->|\s+/g, '')).toBe('08:00');
});

it('counts the difference on the server from a named local zone', async () => {
  const markup = await renderToString({
    tag: 'war-clock',
    attributes: { ...FIXED, 'time-zone': 'Asia/Tokyo', 'local-zone': 'UTC' },
  });
  expect(read(markup, 'difference')).toBe('tomorrow · +9 hr');
});

it.each([
  ['no time zone', {}],
  ['no hour cycle', { 'time-zone': 'Asia/Tokyo', 'hour-cycle': null }],
  ['no language', { 'time-zone': 'Asia/Tokyo', lang: null }],
  ['no fixed value', { 'time-zone': 'Asia/Tokyo', value: null }],
])('keeps the placeholder with %s', async (_name, change) => {
  const attributes = Object.fromEntries(
    Object.entries({ ...FIXED, ...change }).filter(
      (entry): entry is [string, string] => entry[1] !== null,
    ),
  );
  const markup = await renderToString({ tag: 'war-clock', attributes });
  expect(markup).toContain('--:--');
});
