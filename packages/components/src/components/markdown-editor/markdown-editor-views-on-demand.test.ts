// The divider and the preview mapping come with the views: late, failed, removed.
import { afterEach, expect, it } from 'vitest';
import type { WarFeature } from '../../base/features.js';
import { mdMake, mdPart, mdPreview, mdTextarea, mdType } from './md-test-kit.js';
import { WarMarkdownEditor } from './war-markdown-editor.js';

afterEach(() => document.body.replaceChildren());

type Feature = { -readonly [K in keyof WarFeature]: WarFeature[K] };
const views = (
  WarMarkdownEditor.features as unknown as Record<string, Feature>
).views!;
const load = views.load;
const tick = () => new Promise((done) => setTimeout(done, 20));
const make = () =>
  mdMake({ mode: 'split', resizable: true, defaultValue: 'a\n\nb' });

it('stays editable with no working divider when the views fail, then recovers', async () => {
  views.load = () => Promise.reject(new Error('offline'));
  const el = await make();
  await tick();
  // Its room stays, but it is not a control.
  expect(mdPart(el, '[role="separator"]')).toBeNull();
  expect(el.sourceToPreview(0)).toBeNull();
  expect(el.previewToSource(el)).toBeNull();
  await mdType(el, 'typed');
  expect(el.getValue()).toBe('typed');
  views.load = load;
});

it('does nothing when the editor leaves before the views arrive', async () => {
  let release = (): void => undefined;
  const held = new Promise<void>((done) => (release = done));
  views.load = () => held.then(load);
  // Not mdMake: updateComplete waits for the views, which are held back.
  const el = document.createElement('war-markdown-editor');
  document.body.append(el);
  el.setAttribute('mode', 'split');
  el.defaultValue = 'a\n\nb';
  await tick();
  el.remove();
  release();
  await tick();
  document.body.append(el);
  await el.updateComplete;
  await tick();
  expect(mdTextarea(el).value).toBe('a\n\nb');
  views.load = load;
});

it('moves the divider and maps places once they have arrived', async () => {
  views.load = load;
  const el = await make();
  await tick();
  await el.updateComplete;
  const divider = mdPart<HTMLElement>(el, '.divider')!;
  divider.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
  );
  await el.updateComplete;
  expect(el.currentSplitRatio).toBeGreaterThan(0.5);
  const block = mdPreview(el).children[1]!;
  expect(el.sourceToPreview(3)).toBe(block);
  expect(el.previewToSource(block)!.start.line).toBe(3);
});
