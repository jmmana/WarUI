import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A09-F07',
  'Plural-aware messages',
  'The messages change form with the count.',
  {
    attributes: [
      ['label', 'Plurals'],
      ['multiple', true],
      ['summary', true],
      ['show-count', true],
      ['searchable', true],
    ],
    setup: ({ s, button }) => {
      button('One result', () => s.search('mango'));
      button('Several', () => s.search('a'));
      button('Spanish', () => {
        s.locale = 'es';
      });
    },
    code: "button('One result', () => s.search('mango'));\nbutton('Several', () => s.search('a'));\nbutton('Spanish', () => { s.locale = 'es'; });",
  },
);
