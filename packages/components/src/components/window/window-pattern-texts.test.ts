import '@warlockcode/warui-core';
import { afterEach, describe, expect, it } from 'vitest';
import './war-window.js';
import './locales/es.js';
import { confirmWindow } from './window-patterns.js';

/** Opens a confirm dialog on a page in one language and returns its button texts. */
async function readButtons(lang: string): Promise<string[]> {
  document.documentElement.lang = lang;
  void confirmWindow('?');
  await new Promise((resolve) => setTimeout(resolve, 20));
  const buttons = [
    ...document.querySelectorAll<HTMLButtonElement>('war-window button'),
  ];
  const texts = buttons.map((button) => button.textContent);
  // Answering closes the dialog, so the next one can open.
  buttons[0]?.click();
  await new Promise((resolve) => setTimeout(resolve, 20));
  return texts;
}

describe('window dialog texts', () => {
  afterEach(() => {
    document.body.replaceChildren();
    document.documentElement.lang = '';
  });

  it('follows the Spanish locale', async () => {
    expect(await readButtons('es')).toEqual(
      expect.arrayContaining(['Aceptar', 'Cancelar']),
    );
  });

  it('keeps the English texts', async () => {
    document.body.replaceChildren();
    expect(await readButtons('en')).toEqual(
      expect.arrayContaining(['OK', 'Cancel']),
    );
  });
});
