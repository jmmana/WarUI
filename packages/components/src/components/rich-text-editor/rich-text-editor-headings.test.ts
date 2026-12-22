import { afterEach, expect, test } from 'vitest';
import '../../locales/es.js';
import './war-rich-text-editor.js';
import type { WarRichTextEditor } from './war-rich-text-editor.js';

const json = {
  type: 'doc',
  content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Hello' }] }],
};

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.lang = '';
});

/** Connects an editor first and configures it afterwards, as the React adapter does. */
async function mountLate(props: Partial<WarRichTextEditor>): Promise<WarRichTextEditor> {
  const editor = document.createElement('war-rich-text-editor');
  document.body.append(editor);
  Object.assign(editor, props);
  await editor.updateComplete;
  return editor;
}

test('defaultValue set after connect and before the first render is shown', async () => {
  const editor = await mountLate({ defaultValue: json });
  expect(editor.text).toBe('Hello');
});

test('value set after connect and before the first render is shown', async () => {
  const editor = await mountLate({ value: json });
  expect(editor.text).toBe('Hello');
});

test('the heading commands turn a paragraph into a heading and back', async () => {
  const editor = await mountLate({ defaultValue: json });
  editor.core.run('heading2');
  expect(editor.toHTML()).toContain('<h2');
  editor.core.run('heading2');
  expect(editor.toHTML()).not.toContain('<h2');
});

test('the heading buttons are pressed on their level and have Spanish names', async () => {
  document.documentElement.lang = 'es';
  const editor = await mountLate({ defaultValue: json, toolbar: ['bold', 'heading2'] });
  const button = () =>
    editor.shadowRoot!.querySelector('[data-command=heading2]');
  await expect.poll(button).not.toBeNull();
  expect(button()!.getAttribute('aria-label')).toBe('Título 2');
  expect(button()!.getAttribute('aria-pressed')).toBe('false');
  (button() as HTMLButtonElement).click();
  await expect.poll(() => button()!.getAttribute('aria-pressed')).toBe('true');
});

test('the highlight and font size controls have Spanish names', async () => {
  document.documentElement.lang = 'es';
  const editor = await mountLate({ defaultValue: json, toolbar: ['highlight', 'fontSize'] });
  const find = (command: string) =>
    editor.shadowRoot!.querySelector(`[data-command=${command}]`);
  await expect.poll(() => find('increaseFontSize')).not.toBeNull();
  expect(find('highlight')!.getAttribute('aria-label')).toBe('Resaltar');
  expect(find('increaseFontSize')!.getAttribute('aria-label')).toBe('Aumentar el tamaño de letra');
  expect(find('fontSize')!.getAttribute('aria-label')).toBe('Tamaño de letra');
});
