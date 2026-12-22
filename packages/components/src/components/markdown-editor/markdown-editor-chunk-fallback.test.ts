import { afterEach, expect, test } from 'vitest';
import type { WarFeature } from '../../base/features.js';
import { WarMarkdownEditor } from './war-markdown-editor.js';

afterEach(() => document.body.replaceChildren());

type Feature = { -readonly [K in keyof WarFeature]: WarFeature[K] };
const features = WarMarkdownEditor.features as unknown as Record<
  string,
  Feature
>;

test('the text stays visible when the view and highlight chunks fail to load', async () => {
  const offline = () => Promise.reject(new Error('offline'));
  features.views!.load = offline;
  features.highlighting!.load = offline;
  const el = document.createElement('war-markdown-editor');
  el.value = '# Title <img src=x>';
  el.mode = 'preview';
  document.body.append(el);
  await el.updateComplete;
  const root = el.shadowRoot!;
  expect(root.querySelector('[data-pane=plain]')!.textContent).toBe(el.value);
  expect(root.querySelector('img')).toBeNull();

  // Without its layer, the textarea must not turn its own text transparent.
  el.sourceHighlighting = true;
  el.mode = 'source';
  await el.updateComplete;
  expect(
    root.querySelector('[part=base]')!.hasAttribute('data-highlight'),
  ).toBe(false);
});
