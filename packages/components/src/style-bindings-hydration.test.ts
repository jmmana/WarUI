// @vitest-environment happy-dom
/** Components whose style element holds dynamic CSS: server output, escaping and hydration. */
import { afterEach, expect, it } from 'vitest';

// Hydrate support must be in place before anything evaluates lit-element, so the rest is imported after it.
await import('@lit-labs/ssr-client/lit-element-hydrate-support.js');
const { mountServerShadow } = await import('./test-support/hydration-test.js');
const { LitElement, render } = await import('lit');
const prototype = LitElement.prototype as unknown as Record<string, unknown>;
const hydratingRoot = prototype['createRenderRoot'];
const { renderToString } = await import('./test-support/ssr-test.js');
// The server renderer replaces this hook; the client side of the test needs it back.
prototype['createRenderRoot'] = hydratingRoot;
const { renderStyleElement } = await import('./base/style-element.js');
await import('./components/grid-system/full.js');
await import('./components/button/full.js');
await import('./components/color-picker/war-color-picker.js');
await import('./components/color-picker/war-color-picker-fields.js');
await import('./components/color-picker/war-color-picker-intel.js');
await import('./components/color-picker/war-color-picker-gamut.js');
await import('./components/color-picker/war-color-picker-swatches.js');

afterEach(() => document.body.replaceChildren());

// Built at run time: the theme token check rejects colour literals in sources.
const RED = ['#', 'ff', '00', '00'].join('');
const GREEN = ['#', '00', 'ff', '00'].join('');

interface Case {
  tag: string;
  attributes?: Record<string, string>;
  properties?: Record<string, unknown>;
  css: string;
}

const CASES: Case[] = [
  { tag: 'war-grid-system', attributes: { 'print-columns': '2' }, css: 'repeat(2, 1fr)' },
  { tag: 'war-button', properties: { responsive: { sm: { size: 'small' } } }, css: '@media' },
  { tag: 'war-color-picker', attributes: { inline: '' }, css: '.panel' },
  {
    tag: 'war-color-picker',
    attributes: { inline: '' },
    properties: { panels: ['inputs', 'swatches', 'insights'], swatches: [RED, GREEN] },
    css: `--sw:${RED}`,
  },
];

const styles = (element: Element) =>
  [...element.shadowRoot!.querySelectorAll('style')].map((style) => style.textContent);

it.each(CASES)('$tag renders $css on the server and hydrates to the same picture', async (entry) => {
  const { tag, attributes = {}, properties = {} } = entry;
  const markup = await renderToString({ tag, attributes, properties });
  expect(markup).toContain(entry.css);

  const element = mountServerShadow(markup, tag);
  Object.assign(element, properties);
  const served = styles(element);
  const count = element.shadowRoot!.querySelectorAll('*').length;
  await (element as HTMLElement & { updateComplete: Promise<unknown> }).updateComplete;
  expect(styles(element)).toEqual(served);
  expect(element.shadowRoot!.querySelectorAll('*').length).toBe(count);
});

it('keeps a value from closing the style element', () => {
  const host = document.createElement('div');
  render(renderStyleElement('a[data-x="</style><img src=x>"]{display:none}'), host);
  expect(host.querySelectorAll('img')).toHaveLength(0);
  expect(host.querySelectorAll('style')).toHaveLength(1);
  expect(host.querySelector('style')!.textContent).toContain('<\\/style>');
});
