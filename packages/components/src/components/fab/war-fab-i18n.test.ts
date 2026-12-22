import { afterEach, expect, it } from 'vitest';
import './war-fab.js';
import type { WarFab } from './war-fab.js';

afterEach(() => document.body.replaceChildren());

async function readKeymap(language: string) {
  const fab = document.createElement('war-fab') as WarFab;
  fab.lang = language;
  fab.label = 'Add';
  document.body.append(fab);
  await fab.updateComplete;
  return fab.keymap[0];
}

it('keeps the English key help', async () => {
  expect(await readKeymap('en')).toEqual({
    keys: 'Enter / Space',
    action: 'activate',
  });
});

it('writes the key help in Spanish', async () => {
  expect(await readKeymap('es')).toEqual({
    keys: 'Enter / Espacio',
    action: 'activar',
  });
});
