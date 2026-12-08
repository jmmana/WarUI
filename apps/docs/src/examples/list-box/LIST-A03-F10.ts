import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A03-F10',
  'Accent, case and locale rules',
  'Accent, case and locale rules decide what matches.',
  {
    attributes: [
      ['label', 'Names'],
      ['searchable', true],
    ],
    setup: ({ s, button }) => {
      s.items = ['José', 'Jose', 'jose', 'Ángel', 'Işıl'];
      button('Query "jose"', () => s.search('jose'));
      button('Respect accents', () => {
        s.ignoreAccents = !s.ignoreAccents;
      });
      button('Case sensitive', () => {
        s.caseSensitive = !s.caseSensitive;
      });
      button('Turkish locale', () => {
        s.locale = 'tr';
        s.search('IŞ');
      });
    },
    code: "s.items = ['José', 'Jose', 'jose', 'Ángel', 'Işıl'];\nbutton('Query \"jose\"', () => s.search('jose'));\nbutton('Respect accents', () => { s.ignoreAccents = !s.ignoreAccents; });\nbutton('Case sensitive', () => { s.caseSensitive = !s.caseSensitive; });\nbutton('Turkish locale', () => { s.locale = 'tr'; s.search('IŞ'); });",
  },
);
