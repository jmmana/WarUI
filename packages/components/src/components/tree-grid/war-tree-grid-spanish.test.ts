import { en, es } from '@warlockcode/warui-core/i18n/messages/tree-grid';
import { afterEach, expect, it } from 'vitest';
import { registerMessages } from '../../base/messages.js';
import './war-tree-grid.js';

afterEach(() => document.body.replaceChildren());

async function readEmptyGrid(language: string) {
  const grid = document.createElement('war-tree-grid');
  grid.locale = language;
  document.body.append(grid);
  await grid.updateComplete;
  return grid.shadowRoot!.textContent;
}

it('keeps the English texts', async () => {
  expect(await readEmptyGrid('en')).toContain('No data');
});

it('writes the texts in Spanish', async () => {
  registerMessages('tree-grid', 'es', es);
  const text = await readEmptyGrid('es');
  expect(text).toContain('Sin datos');
  expect(text).toContain('Nombre');
  expect(Object.keys(es)).toEqual(Object.keys(en));
});
