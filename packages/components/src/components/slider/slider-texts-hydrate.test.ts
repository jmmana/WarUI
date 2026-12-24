// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarSlider } from './war-slider.js';

// Hydrate support must be in place before anything evaluates lit-element.
await import('@lit-labs/ssr-client/lit-element-hydrate-support.js');
const { mountServerShadow } = await import('../../test-support/hydration-test.js');
const { LitElement } = await import('lit');
const prototype = LitElement.prototype as unknown as Record<string, unknown>;
const hydratingRoot = prototype['createRenderRoot'];
const { renderToString } = await import('../../test-support/ssr-test.js');
// The server renderer replaces this hook; the client side of the test needs it back.
prototype['createRenderRoot'] = hydratingRoot;
await import('./war-slider.js');
const { catalog } = await import('./slider-constants.js');
const { BUILTIN_DE } = await import('./slider-locale-de.js');

afterEach(() => document.body.replaceChildren());

/** Every visible text and naming attribute of the shadow root. */
function readWords(slider: WarSlider): string[] {
  const words: string[] = [];
  for (const node of slider.shadowRoot!.querySelectorAll('*')) {
    if (node.tagName === 'STYLE') continue;
    for (const name of ['aria-label', 'aria-valuetext', 'aria-description', 'title'])
      if (node.hasAttribute(name)) words.push(`${name}=${node.getAttribute(name)}`);
    for (const child of node.childNodes)
      if (child.nodeType === 3 && child.textContent!.trim())
        words.push(child.textContent!.trim());
  }
  return words;
}

/** Server markup of the plain entry (English), hydrated by a client that asks for `locale`. */
async function hydrate(locale: string): Promise<WarSlider> {
  // The server has no built-in texts for this language yet: it writes English.
  const markup = (await renderToString({ tag: 'war-slider' })).replace(
    '<war-slider',
    `<war-slider locale="${locale}"`,
  );
  expect(markup).toContain('aria-label="Slider"');
  const slider = mountServerShadow(markup, 'war-slider') as WarSlider;
  const base = slider.shadowRoot!.querySelector('.base');
  await slider.updateComplete;
  // The server nodes were hydrated, not replaced.
  expect(slider.shadowRoot!.querySelector('.base')).toBe(base);
  expect(slider.shadowRoot!.querySelectorAll('.base').length).toBe(1);
  return slider;
}

async function readClientWords(locale: string): Promise<string[]> {
  const slider = document.createElement('war-slider') as WarSlider;
  Object.assign(slider, { locale });
  document.body.appendChild(slider);
  await slider.updateComplete;
  await vi.waitFor(() => expect(readWords(slider)).not.toContain('aria-label=Slider'));
  return readWords(slider);
}

describe('slider: hydrating English server markup in another language', () => {
  it('translates every text when the client still has to download it', async () => {
    const slider = await hydrate('fr');
    const expected = await readClientWords('fr');
    await vi.waitFor(() => expect(readWords(slider)).toEqual(expected));
  });

  it('translates every text when the client already has the language', async () => {
    catalog.register('de', BUILTIN_DE);
    const slider = await hydrate('de');
    const expected = await readClientWords('de');
    await vi.waitFor(() => expect(readWords(slider)).toEqual(expected));
  });
});
