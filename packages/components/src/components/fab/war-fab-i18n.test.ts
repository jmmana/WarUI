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

async function addAskingFab() {
  const fab = document.createElement('war-fab') as WarFab;
  fab.lang = 'es';
  fab.label = 'Crear';
  fab.confirm = '¿Seguro?';
  document.body.append(fab);
  await fab.updateComplete;
  fab.shadowRoot!.querySelector<HTMLElement>('[part="base"]')!.click();
  await fab.updateComplete;
  return fab;
}

it.each([
  ['[part="base"]', 'aria-label', 'Crear'],
  ['[part="confirm"]', 'aria-label', '¿Seguro?'],
  ['[part="confirm"] [data-yes]', null, 'Confirmar'],
  ['[part="confirm"] [data-no]', null, 'Cancelar'],
])('shows %s (%s) in Spanish as %s', async (selector, attribute, expected) => {
  const fab = await addAskingFab();
  const node = fab.shadowRoot!.querySelector(selector)!;
  expect(
    attribute ? node.getAttribute(attribute) : node.textContent?.trim(),
  ).toBe(expected);
});
