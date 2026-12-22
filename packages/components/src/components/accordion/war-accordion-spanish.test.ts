import { es } from '@warlockcode/warui-core/i18n/messages/accordion';
import { expect, it } from 'vitest';
import { registerMessages } from '../../base/messages.js';
import { getAccordionMessage } from './accordion-messages.js';

const read = (locale: string, key: string) =>
  getAccordionMessage(locale, key).value;

it('keeps the English texts', () => {
  expect(read('en', 'bulkActions')).toBe('Bulk actions');
  expect(read('en', 'itemCount')).toEqual({
    one: '{count} item',
    other: '{count} items',
  });
});

it('writes the texts in Spanish once registered', () => {
  registerMessages('accordion', 'es', es);
  expect(read('es-CO', 'bulkActions')).toBe('Acciones en bloque');
  expect(read('es', 'itemCount')).toEqual({
    one: '{count} elemento',
    other: '{count} elementos',
  });
});
