/** Editing over the "all" selection, which Firefox and Safari keep as it is after Ctrl or Cmd+A. */
import { afterEach, expect, test } from 'vitest';
import './war-rich-text-editor.js';
import type { WarRichTextEditor } from './war-rich-text-editor.js';

const json = {
  type: 'doc',
  content: [
    { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Scope' }] },
    { type: 'paragraph', content: [{ type: 'text', text: 'Price' }] },
  ],
};

afterEach(() => document.body.replaceChildren());

/** An editor holding a heading and a paragraph, with everything selected. */
async function mountSelected(): Promise<WarRichTextEditor> {
  const editor = document.createElement('war-rich-text-editor');
  editor.defaultValue = json;
  document.body.append(editor);
  await editor.updateComplete;
  editor.core.setSelection({ type: 'all' }, 'user');
  return editor;
}

test('typing replaces everything with a paragraph and goes on inside it', async () => {
  const editor = await mountSelected();
  editor.core.insertText('N', 'user');
  editor.core.insertText('ew', 'user');
  expect(editor.toHTML()).toBe('<p>New</p>');
});

test('deleting everything leaves an empty editor that takes text', async () => {
  const editor = await mountSelected();
  editor.core.run('deleteBackward');
  editor.core.insertText('New', 'user');
  expect(editor.toHTML()).toBe('<p>New</p>');
});

test('pasted plain text replaces everything', async () => {
  const editor = await mountSelected();
  editor.paste({ text: 'New' });
  expect(editor.toHTML()).toBe('<p>New</p>');
});

test('Enter over everything leaves an editor that takes text', async () => {
  const editor = await mountSelected();
  editor.core.run('splitBlock');
  editor.core.insertText('New', 'user');
  expect(editor.toHTML()).toContain('New');
  expect(editor.toHTML()).not.toContain('Scope');
});

test('a line break or cut content over everything never leaves the old text', async () => {
  for (const [name, args] of [['insertContent', [{ type: 'hard_break' }]], ['deleteSelection', []]] as const) {
    const editor = await mountSelected();
    editor.core.run(name, ...args);
    editor.core.insertText('New', 'user');
    expect(editor.toHTML()).toContain('New');
    expect(editor.toHTML()).not.toContain('Scope');
    document.body.replaceChildren();
  }
});
