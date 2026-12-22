import { expect, it } from 'vitest';
import './war-transfer-list.js';
import es from './locales/transfer-es.js';
import { transferListMessages } from './transfer-messages.js';

it('keeps the English texts', () => {
  expect(transferListMessages['moveUp']).toBe('Move up');
});

it('has a Spanish text for every English one', () => {
  expect(Object.keys(es).sort()).toEqual(
    Object.keys(transferListMessages).sort(),
  );
});

it.each([
  ['[data-side="source"] [part="title"]', null, 'Disponibles'],
  ['[data-side="target"] [part="title"]', null, 'Seleccionados'],
  [
    '[data-side="source"] [part="select-all"]',
    'aria-label',
    'Seleccionar todo en Disponibles',
  ],
  [
    '[data-side="source"] [part="search-input"]',
    'aria-label',
    'Buscar en Disponibles',
  ],
  [
    '[part~="button-move-right"]',
    'aria-label',
    'Mover la selección a Seleccionados',
  ],
  ['[part="empty"]', null, 'Sin elementos'],
])('shows %s (%s) in Spanish as %s', async (selector, attribute, expected) => {
  const list = document.createElement('war-transfer-list');
  Object.assign(list, {
    searchable: true,
    items: [{ key: 'a', label: 'Alfa' }],
  });
  document.body.append(list);
  await list.setLocale('es');
  const node = list.shadowRoot!.querySelector(selector)!;
  expect(
    attribute ? node.getAttribute(attribute) : node.textContent?.trim(),
  ).toBe(expected);
  list.remove();
});
