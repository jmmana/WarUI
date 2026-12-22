import { es } from '@warlockcode/warui-core/i18n/messages/accordion';
import { expect, it } from 'vitest';
import './war-accordion.js';
import type { WarAccordion } from './war-accordion.js';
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

const SECTIONS = [
  { value: 'a', header: 'Uno', content: 'x' },
  { value: 'b', header: 'Dos', content: 'y' },
];

async function addSpanishList(props: object) {
  registerMessages('accordion', 'es', es);
  const list = document.createElement('war-accordion-list') as WarAccordion;
  Object.assign(list, { locale: 'es', items: SECTIONS, ...props });
  document.body.append(list);
  await list.updateComplete;
  await new Promise((done) => setTimeout(done, 30));
  return list;
}

const TOOLBAR = { toolbar: true, expandMode: 'multiple' };
const BULK = { selectedIds: ['a'], bulkActions: [{ id: 'x', label: 'X' }] };

it.each([
  ['[part="bulk-controls"] button', null, 'Expandir todo', TOOLBAR],
  [
    '[part="bulk-controls"] button',
    'aria-label',
    'Expandir todo: secciones',
    TOOLBAR,
  ],
  ['[part="bulk-bar"]', 'aria-label', 'Acciones en bloque', BULK],
  ['[role="status"] .sr-only', null, 'Cargando', { loading: true }],
  ['slot[name="empty"]', null, 'Sin elementos', { items: [] }],
])(
  'shows %s (%s) in Spanish as %s',
  async (selector, attribute, expected, props) => {
    const list = await addSpanishList(props);
    const node = list.shadowRoot!.querySelector(selector)!;
    expect(
      attribute ? node.getAttribute(attribute) : node.textContent?.trim(),
    ).toBe(expected);
    list.remove();
  },
);
