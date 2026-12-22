/** The toolbar code arrives late: the editor already takes text, and the toolbar acts on the selection. */
import { afterEach, expect, it, vi } from 'vitest';
import { WarRichTextEditor } from './war-rich-text-editor.js';

const gate = vi.hoisted(() => {
  let open = () => {};
  const wait = new Promise<void>((resolve) => (open = resolve));
  return { open: () => open(), wait };
});

vi.mock('./features/toolbar.js', async (importOriginal) => {
  await gate.wait;
  // The feature runtime reads every optional hook of a module.
  return { ...(await importOriginal<object>()), createController: undefined };
});

afterEach(() => document.body.replaceChildren());

it('keeps text and selection typed before the toolbar arrives', async () => {
  const editor = new WarRichTextEditor();
  editor.toolbar = ['bold'];
  document.body.append(editor);
  await Promise.resolve();
  expect(editor.shadowRoot!.querySelector('.toolbar')).toBeNull();
  editor.insertText('hello');
  editor.setSelection(1, 6);
  gate.open();
  await editor.updateComplete;
  expect(editor.text).toBe('hello');
  editor.shadowRoot!.querySelector<HTMLButtonElement>('[data-command="bold"]')!.click();
  expect(editor.isMarkActive('bold')).toBe('all');
  await editor.updateComplete;
  expect(
    editor.shadowRoot!.querySelector('[data-command="bold"]')!.getAttribute('aria-pressed'),
  ).toBe('true');
});
