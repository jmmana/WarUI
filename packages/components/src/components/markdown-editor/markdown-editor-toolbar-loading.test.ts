// The toolbar before its code arrives, when it cannot, and after Retry.
import { afterEach, expect, it } from 'vitest';
import type { WarFeature } from '../../base/features.js';
import '../../ssr.js';
import { renderToString } from '../../test-support/ssr-test.js';
import { mdMake, mdPart } from './md-test-kit.js';
import { WarMarkdownEditor } from './war-markdown-editor.js';

afterEach(() => document.body.replaceChildren());

type Feature = { -readonly [K in keyof WarFeature]: WarFeature[K] };
const feature = (
  WarMarkdownEditor.features as unknown as Record<string, Feature>
).toolbar!;
const load = feature.load;
const tick = () => new Promise((done) => setTimeout(done, 20));

it('keeps the space on the server', async () => {
  const markup = await renderToString({
    tag: 'war-markdown-editor',
    attributes: { toolbar: true },
  });
  expect(markup).toContain('block-size:2.75rem');
});

it('keeps the space, says when the load fails, and loads on Retry', async () => {
  feature.load = () => Promise.reject(new Error('offline'));
  const el = await mdMake({ toolbar: true });
  await tick();
  await el.updateComplete;
  const retry = mdPart<HTMLButtonElement>(el, 'button[data-retry]')!;
  expect(retry.textContent.trim()).toBe('The toolbar did not load. Retry');
  feature.load = load;
  retry.click();
  await el.updateComplete;
  expect(mdPart(el, '[aria-hidden]')).not.toBeNull();
  await tick();
  await el.updateComplete;
  expect(mdPart(el, '.toolbar')).not.toBeNull();
});
