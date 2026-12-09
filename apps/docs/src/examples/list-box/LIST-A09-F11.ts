import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A09-F11',
  'Pseudo-locale and layout testing',
  'The pseudo-locale expands built-in strings to expose layout problems.',
  {
    attributes: [
      ['label', 'Pseudo'],
      ['multiple', true],
      ['searchable', true],
      ['select-all', true],
      ['summary', true],
    ],
    setup: ({ s, button }) => {
      button('Toggle pseudo-locale', () => {
        s.pseudoLocale = !s.pseudoLocale;
      });
    },
    code: "button('Toggle pseudo-locale', () => { s.pseudoLocale = !s.pseudoLocale; });",
  },
);
