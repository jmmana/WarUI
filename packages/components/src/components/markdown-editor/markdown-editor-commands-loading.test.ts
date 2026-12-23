// The command methods before their code arrives, and when it cannot.
import { afterEach, expect, it } from 'vitest';
import type { WarFeature } from '../../base/features.js';
import { mdMake, mdTextarea } from './md-test-kit.js';
import { WarMarkdownEditor } from './war-markdown-editor.js';

afterEach(() => document.body.replaceChildren());

type Feature = { -readonly [K in keyof WarFeature]: WarFeature[K] };
const feature = (WarMarkdownEditor.features as unknown as Record<string, Feature>)
  .commands!;
const load = feature.load;

const shout = {
  id: 'shout',
  label: 'Shout',
  run: (c: { insert(text: string): void }) => c.insert('A'),
};

it('answers and keeps registrations while the code is away, then retries', async () => {
  feature.load = () => Promise.reject(new Error('offline'));
  const el = await mdMake({ defaultValue: 'a' });
  el.setSelection(0, 1);
  el.registerCommand(shout);
  expect(el.canExecute('bold')).toBe(true);
  expect(el.canExecute('shout')).toBe(true);
  expect(el.canExecute('undo')).toBe(false);
  expect(el.canExecute('nope')).toBe(false);
  expect(el.listCommands().map((c) => c.id)).toContain('shout');
  expect(el.listCommands()).toHaveLength(12);
  expect(el.getCommand('bold')).toEqual({
    id: 'bold',
    label: 'Bold',
    source: 'built-in',
    toggle: true,
  });
  el.readOnly = true;
  expect(el.canExecute('bold')).toBe(false);
  el.readOnly = false;
  el.disabled = true;
  expect(el.canExecute('bold')).toBe(false);
  el.disabled = false;
  el.mode = 'preview';
  expect(el.canExecute('bold')).toBe(false);
  el.mode = 'source';
  await el.updateComplete;
  expect(await el.execute('bold')).toEqual({
    ok: false,
    changed: false,
    reason: 'not-ready',
  });
  expect(mdTextarea(el).value).toBe('a');

  // The editor leaves the page while a command waits for the code.
  let arrive!: () => void;
  feature.load = () =>
    new Promise((done) => {
      arrive = () => done(load());
    });
  const waiting = el.execute('shout');
  await new Promise((done) => setTimeout(done));
  el.remove();
  arrive();
  expect(await waiting).toEqual({
    ok: false,
    changed: false,
    reason: 'not-ready',
  });
  expect(el.canExecute('bold')).toBe(false);

  document.body.append(el);
  await el.updateComplete;
  el.setSelection(0, 1);
  expect(await el.execute('shout')).toEqual({ ok: true, changed: true });
  expect(mdTextarea(el).value).toBe('A');
});
