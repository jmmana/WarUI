/** Controlled mode when the app sets `value` back a moment later, as React does. */
import { afterEach, expect, test } from 'vitest';
import { compose } from './rte-test-kit.js';
import './war-rich-text-editor.js';
import type { WarRichTextEditor } from './war-rich-text-editor.js';

const json = { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Scope' }] }] };

afterEach(() => document.body.replaceChildren());

/** An editor whose app writes every change back in a later task. */
async function mountEchoing(): Promise<{ editor: WarRichTextEditor; log: string[] }> {
  const editor = document.createElement('war-rich-text-editor');
  editor.value = json;
  editor.answerWait = 100;
  const log: string[] = [];
  editor.onValueChange = (value, meta) => {
    log.push(`${meta.origin} ${editor.text}`);
    setTimeout(() => (editor.value = value));
  };
  document.body.append(editor);
  await editor.updateComplete;
  editor.core.setTextSelection(6);
  return { editor, log };
}

const later = () => new Promise((done) => setTimeout(done, 30));

test('text typed one key at a time stays, in order, with the caret after it', async () => {
  const { editor, log } = await mountEchoing();
  for (const key of ' and price') {
    editor.core.insertText(key, 'user');
    await later();
    log.push(`after "${key}": ${editor.text} ${JSON.stringify(editor.core.state.selection)}`);
  }
  expect(editor.text, log.join('\n')).toBe('Scope and price');
});

test('two keys before the app answers both stay', async () => {
  const { editor } = await mountEchoing();
  editor.core.insertText('a', 'user');
  editor.core.insertText('b', 'user');
  await later();
  expect(editor.text).toBe('Scopeab');
});

/** An editor whose app answers each change with `answer`, at once or `wait` ms later. */
async function mountAnswering(answer: (text: string) => string | null, wait?: number) {
  const editor = document.createElement('war-rich-text-editor');
  editor.value = json;
  editor.answerWait = 100;
  editor.onValueChange = () => {
    const text = answer(editor.text);
    if (text === null) return;
    const set = () => (editor.value = { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text }] }] });
    if (wait === undefined) set();
    else setTimeout(set, wait);
  };
  document.body.append(editor);
  await editor.updateComplete;
  editor.core.setTextSelection(6);
  return editor;
}

const afterWait = () => new Promise((done) => setTimeout(done, 500));

async function type(editor: WarRichTextEditor, text: string, pause = 30): Promise<void> {
  for (const key of text) {
    editor.core.insertText(key, 'user');
    await new Promise((done) => setTimeout(done, pause));
  }
}

test('an echo that arrives late and behind does not undo later typing', async () => {
  const editor = await mountAnswering((text) => text, 120);
  await type(editor, ' and price', 20);
  expect(editor.text).toBe('Scope and price');
  await afterWait();
  expect(editor.text).toBe('Scope and price');
});

test('fast typing with no pause keeps everything', async () => {
  const editor = await mountAnswering((text) => text, 0);
  for (const key of ' and price') editor.core.insertText(key, 'user');
  await afterWait();
  expect(editor.text).toBe('Scope and price');
});

test('an app that upper-cases wins, at once or later, and the caret stays', async () => {
  for (const wait of [undefined, 0]) {
    const editor = await mountAnswering((text) => text.toUpperCase(), wait);
    await type(editor, 'abc');
    expect(editor.text, `wait ${wait}`).toBe('SCOPEABC');
    document.body.replaceChildren();
  }
});

test('an app that gives no answer gets its value back', async () => {
  const editor = await mountAnswering(() => null);
  await type(editor, 'x');
  await afterWait();
  expect(editor.text).toBe('Scope');
});

test('an app that answers with the old value wins after the wait, since that repeats it', async () => {
  const editor = await mountAnswering(() => 'Scope');
  await type(editor, 'x');
  expect(editor.text).toBe('Scopex');
  await afterWait();
  expect(editor.text).toBe('Scope');
});

test('a repeat of the old value does not make the editor forget a later answer', async () => {
  const editor = await mountAnswering(() => 'Scope');
  const app = editor.onValueChange!;
  editor.onValueChange = (value, meta) => {
    app(value, meta);
    setTimeout(() => (editor.value = value), 300);
  };
  editor.core.insertText('a', 'user');
  await new Promise((done) => setTimeout(done, 200));
  editor.value = structuredClone(json);
  await afterWait();
  expect(editor.text).toBe('Scopea');
});

test('leaving the page during the wait leaves the value of the app', async () => {
  const editor = await mountAnswering(() => null);
  editor.core.insertText('x', 'user');
  editor.remove();
  expect(editor.text).toBe('Scope');
});

test('an app that refuses past a limit keeps what it accepted', async () => {
  const editor = await mountAnswering((text) => (text.length <= 7 ? text : null), 0);
  await type(editor, 'abc');
  await afterWait();
  expect(editor.text).toBe('Scopeab');
});

test('undo after echoes takes the typed text back and the app follows', async () => {
  const editor = await mountAnswering((text) => text, 0);
  await type(editor, 'ab');
  editor.undo();
  await afterWait();
  expect(editor.text).toBe('Scope');
  editor.redo();
  await afterWait();
  expect(editor.text).toBe('Scopeab');
});

test('composed input stays when the echo of the text before it arrives meanwhile', async () => {
  const editor = await mountAnswering((text) => text, 100);
  await type(editor, 'a', 0);
  const surface = editor.shadowRoot!.querySelector('.surface')!;
  surface.dispatchEvent(new CompositionEvent('compositionstart'));
  await new Promise((done) => setTimeout(done, 200));
  compose(editor, 'ñ');
  await afterWait();
  expect(editor.text).toBe('Scopeañ');
});

test('with no wait, a late echo does not leave a selection that eats the next key', async () => {
  const editor = await mountAnswering((text) => text, 0);
  editor.answerWait = 0;
  await type(editor, ' and price');
  expect(editor.text).toBe('Scope and price');
});

test('with no wait, a refused edit comes back at once', async () => {
  const editor = await mountAnswering(() => null);
  editor.answerWait = 0;
  editor.core.insertText('x', 'user');
  expect(editor.text).toBe('Scope');
});

test('an answer later than the wait does not lose what was typed meanwhile', async () => {
  const editor = await mountAnswering((text) => text, 300);
  editor.core.insertText('a', 'user');
  await new Promise((done) => setTimeout(done, 200));
  expect(editor.text, 'the silence puts the value back').toBe('Scope');
  editor.core.insertText('b', 'user');
  const seen: string[] = [];
  editor.core.on('change', () => seen.push(editor.text));
  await new Promise((done) => setTimeout(done, 1500));
  expect(editor.text).toBe('Scopeab');
  expect(seen, 'the late echo of `b` alone is not shown').not.toContain('Scopeb');
  expect(editor.core.state.selection).toMatchObject({ anchor: 8, head: 8 });
});

test('a change sent late by changeDebounce is not undone by the wait', async () => {
  const editor = await mountAnswering((text) => text, 0);
  editor.changeDebounce = 200;
  await editor.updateComplete;
  await type(editor, 'abc', 60);
  await afterWait();
  expect(editor.text).toBe('Scopeabc');
});
