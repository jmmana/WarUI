// The command methods before their code arrives, and when it cannot.
import { afterEach, expect, it } from 'vitest';
import type { WarFeature } from '../../base/features.js';
import { mdMake, mdTextarea } from './md-test-kit.js';
import { WarMarkdownEditor } from './war-markdown-editor.js';

afterEach(() => document.body.replaceChildren());

type Feature = { -readonly [K in keyof WarFeature]: WarFeature[K] };
const feature = (WarMarkdownEditor.features as unknown as Record<string, Feature>)
  .commands!;

it('keeps what was asked while the code is away and retries after a failure', async () => {
  const load = feature.load;
  feature.load = () => Promise.reject(new Error('offline'));
  const el = await mdMake({ defaultValue: 'a' });
  el.setSelection(0, 1);
  el.registerCommand({
    id: 'shout',
    label: 'Shout',
    run: (c) => c.insert('A'),
  });
  expect(el.canExecute('bold')).toBe(false);
  expect(el.listCommands()).toEqual([]);
  expect(await el.execute('bold')).toEqual({
    ok: false,
    changed: false,
    reason: 'not-ready',
  });
  expect(mdTextarea(el).value).toBe('a');

  feature.load = load;
  expect(await el.execute('shout')).toEqual({ ok: true, changed: true });
  expect(mdTextarea(el).value).toBe('A');
});
