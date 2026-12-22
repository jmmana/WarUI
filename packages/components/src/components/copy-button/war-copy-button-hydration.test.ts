// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarCopyButton } from './war-copy-button.js';

// Hydrate support must be in place before anything evaluates lit-element, so the rest is imported after it.
await import('@lit-labs/ssr-client/lit-element-hydrate-support.js');
const { defineFeatures, provideFeatures } = await import('../../base/features.js');
const { mountServerShadow } = await import('../../test-support/hydration-test.js');
const { LitElement } = await import('lit');
const prototype = LitElement.prototype as unknown as Record<string, unknown>;
const hydratingRoot = prototype['createRenderRoot'];
const { renderToString } = await import('../../test-support/ssr-test.js');
// The server renderer replaces this hook; the client side of the test needs it back.
prototype['createRenderRoot'] = hydratingRoot;
const theme = await import('./features/theme.js');
const button = await import('./war-copy-button.js');

type Load = typeof button.WarCopyButton.features.theme.load;
type Chunk = 'normal' | 'slow' | 'blocked';

const attributes = { value: 'hello', 'font-scale': '2' };
const settle = () => new Promise((resolve) => setTimeout(resolve, 30));

// The theme is an adopted sheet written by the client, so both server entries send the same markup.
const normalMarkup = await renderToString({ tag: 'war-copy-button', attributes });
provideFeatures(button.WarCopyButton, { theme });
const fullMarkup = await renderToString({ tag: 'war-copy-button', attributes });

let serial = 0;
/** Mounts server markup on a button whose theme code is loaded, slow or blocked. */
function hydrate(markup: string, client: 'normal' | 'full', chunk: Chunk) {
  const original = button.WarCopyButton.features.theme;
  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  const load: Load = async () => {
    if (chunk !== 'normal') await gate;
    if (chunk === 'blocked') throw new Error('chunk failed');
    return original.load();
  };
  const tag = `war-copy-button-client-${++serial}`;
  customElements.define(
    tag,
    class extends button.WarCopyButton {
      static override features = defineFeatures({
        ...button.WarCopyButton.features,
        theme: { ...original, load },
      });
    },
  );
  if (client === 'full')
    provideFeatures(customElements.get(tag) as typeof button.WarCopyButton, { theme });
  return { el: mountServerShadow(markup, tag) as WarCopyButton, release };
}

const sheetText = (el: WarCopyButton) =>
  [...el.shadowRoot!.adoptedStyleSheets]
    .flatMap((sheet) => [...sheet.cssRules].map((rule) => rule.cssText))
    .join(' ');

describe('war-copy-button themed server rendering and hydration', () => {
  afterEach(() => {
    document.body.replaceChildren();
    vi.restoreAllMocks();
  });

  describe.each([
    ['normal', 'normal'],
    ['full', 'normal'],
    ['full', 'full'],
    ['normal', 'full'],
  ] as const)('server %s, client %s', (server, client) => {
    it.each(['normal', 'slow', 'blocked'] as const)(
      'hydrates one button that copies with a %s theme chunk',
      async (chunk) => {
        vi.spyOn(console, 'warn').mockImplementation(() => undefined);
        const errors = vi.spyOn(console, 'error');
        const written: string[] = [];
        const markup = server === 'full' ? fullMarkup : normalMarkup;
        const { el, release } = hydrate(markup, client, chunk);
        el.clipboard = {
          writeText: (text: string) => Promise.resolve(void written.push(text)),
        };
        await settle();
        const painted = el.shadowRoot!.querySelectorAll('[part=base]');
        expect(painted).toHaveLength(1);
        painted[0]!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        await settle();
        expect(written).toEqual(['hello']);
        release();
        await el.updateComplete;
        await settle();
        expect(el.shadowRoot!.querySelectorAll('[part=base]')).toHaveLength(1);
        const isThemed = client === 'full' || chunk !== 'blocked';
        expect(sheetText(el).includes('--war-font-size-md: 2rem')).toBe(isThemed);
        expect(errors).not.toHaveBeenCalled();
      },
    );
  });
});
