import { afterEach, describe, expect, it } from 'vitest';
import './full.js';
import './locales/es.js';

/** Mounts a split editor holding a note, in one language. */
async function renderEditor(lang: string): Promise<ShadowRoot> {
  const editor = document.createElement('war-markdown-editor');
  Object.assign(editor, {
    lang,
    mode: 'split',
    dialect: 'extended',
    helpOpen: true,
    value: '> [!NOTE]\n> a',
  });
  document.body.append(editor);
  await editor.updateComplete;
  await new Promise((resolve) => setTimeout(resolve, 50));
  return editor.shadowRoot!;
}

const readLabels = (root: ShadowRoot): string[] =>
  [...root.querySelectorAll('[aria-label]')].map((node) =>
    node.getAttribute('aria-label')!,
  );

describe('war-markdown-editor texts', () => {
  afterEach(() => document.body.replaceChildren());

  it('follows the Spanish locale', async () => {
    const root = await renderEditor('es');
    expect(readLabels(root)).toContain('Modo del editor');
    expect(root.textContent).toContain('Dividido');
    expect(root.textContent).toContain('Deshacer');
    expect(root.textContent).toContain('Nota');
  });

  it('keeps the English texts', async () => {
    const root = await renderEditor('en');
    expect(readLabels(root)).toContain('Editor mode');
    expect(root.textContent).toContain('Split');
    expect(root.textContent).toContain('Undo');
    expect(root.textContent).toContain('Note');
  });
});
