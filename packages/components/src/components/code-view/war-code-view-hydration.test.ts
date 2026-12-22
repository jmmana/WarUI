// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarCodeView } from './war-code-view.js';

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
const engine = await import('./features/engine.js');
const viewer = await import('./war-code-view.js');

type Load = typeof viewer.WarCodeView.features.engine.load;
type Chunk = 'normal' | 'slow' | 'blocked';

/** Defines a viewer with its own, not yet loaded, engine feature. */
function define(tag: string, chunk: Chunk): () => void {
  const original = viewer.WarCodeView.features.engine;
  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  const load: Load = async () => {
    if (chunk !== 'normal') await gate;
    if (chunk === 'blocked') throw new Error('chunk failed');
    return original.load();
  };
  customElements.define(
    tag,
    class extends viewer.WarCodeView {
      static override features = defineFeatures({
        ...viewer.WarCodeView.features,
        engine: { ...original, load },
      });
    },
  );
  return release;
}

const CODE = 'select a, b from t where x = 1 -- note\norder by a';
const attributes = { code: CODE, language: 'sql', 'line-numbers': true } as const;
const settle = () => new Promise((resolve) => setTimeout(resolve, 30));

// Server markup first: a plain one from the normal entry, then coloured ones as `full` renders.
define('war-code-view-server-plain', 'normal');
const plain = await renderToString({ tag: 'war-code-view-server-plain', attributes });
const plainFormat = await renderToString({
  tag: 'war-code-view-server-plain',
  attributes: { ...attributes, formatted: true },
});
provideFeatures(viewer.WarCodeView, { engine });
const full = await renderToString({ tag: 'war-code-view', attributes });
const fullFormat = await renderToString({
  tag: 'war-code-view',
  attributes: { ...attributes, formatted: true },
});

let serial = 0;
/** Mounts server markup, then defines its element with a normal or a full client. */
function hydrate(markup: string, client: 'normal' | 'full', chunk: Chunk) {
  const tag = `war-code-view-client-${++serial}`;
  const release = define(tag, chunk);
  if (client === 'full')
    provideFeatures(customElements.get(tag) as typeof viewer.WarCodeView, { engine });
  const el = mountServerShadow(markup, tag) as WarCodeView;
  return { el, release };
}

const linesOf = (el: WarCodeView) =>
  [...el.shadowRoot!.querySelectorAll('.line .text')].map((n) => n.textContent);
const serverLines = (markup: string) => {
  const box = document.createElement('div');
  box.innerHTML = /<template[^>]*>([\s\S]*)<\/template>/.exec(markup)![1]!;
  return [...box.querySelectorAll('.line .text')].map((n) => n.textContent);
};
const hasColours = (el: WarCodeView) => !!el.shadowRoot!.querySelector('[class^="t-"]');

const chunks: Chunk[] = ['normal', 'slow', 'blocked'];
const cases = [
  ['normal', 'normal'],
  ['full', 'normal'],
  ['full', 'full'],
  ['normal', 'full'],
] as const;

describe('war-code-view server rendering and hydration', () => {
  afterEach(() => {
    document.body.replaceChildren();
    vi.restoreAllMocks();
  });

  it('renders colours on the server only with the full entry', () => {
    expect(plain).not.toContain('class="t-');
    expect(full).toContain('class="t-');
    expect(serverLines(fullFormat).length).toBeGreaterThan(2);
  });

  describe.each(cases)('server %s, client %s', (server, client) => {
    it.each(chunks)('keeps every line with a %s engine chunk', async (chunk) => {
      vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      const errors = vi.spyOn(console, 'error');
      const markup = server === 'full' ? full : plain;
      const { el, release } = hydrate(markup, client, chunk);
      await settle();
      expect(linesOf(el)).toEqual(serverLines(markup));
      release();
      await el.updateComplete;
      await settle();
      expect(el.shadowRoot!.querySelectorAll('.base')).toHaveLength(1);
      expect(linesOf(el)).toEqual(CODE.split('\n'));
      expect(hasColours(el)).toBe(client === 'full' || chunk !== 'blocked');
      expect(errors).not.toHaveBeenCalled();
    });

    it.each(chunks)('keeps formatted code with a %s engine chunk', async (chunk) => {
      vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      const markup = server === 'full' ? fullFormat : plainFormat;
      const { el, release } = hydrate(markup, client, chunk);
      await settle();
      expect(linesOf(el).length).toBeGreaterThan(0);
      release();
      await el.updateComplete;
      await settle();
      const isFormatted = server === 'full' || client === 'full' || chunk !== 'blocked';
      expect(linesOf(el)).toEqual(serverLines(isFormatted ? fullFormat : plainFormat));
      expect(el.getText()).toBe(linesOf(el).join('\n'));
    });
  });
});
