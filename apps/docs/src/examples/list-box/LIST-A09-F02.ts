import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A09-F02',
  'Translatable strings',
  'Strings can be replaced per element or per language.',
  {
    attributes: [
      ['label', 'Strings'],
      ['multiple', true],
      ['searchable', true],
      ['select-all', true],
      ['summary', true],
    ],
    setup: async ({ s, button }) => {
      const { WarListBox } = await import('@warlockcode/warui');
      button('Spanish', () => {
        s.locale = 'es';
      });
      button('Override one string', () => {
        s.messages = { listBoxSelectAll: 'Take everything' };
      });
      button('setMessages for French', () => {
        s.messages = null;
        WarListBox.setMessages('fr', {
          listBoxSelectAll: 'Tout choisir',
          listBoxClear: 'Effacer',
          listBoxSearch: 'Chercher',
        });
        s.locale = 'fr';
      });
    },
    code: "const { WarListBox } = await import('@warlockcode/warui');\nbutton('Spanish', () => { s.locale = 'es'; });\nbutton('Override one string', () => { s.messages = { listBoxSelectAll: 'Take everything' }; });\nbutton('setMessages for French', () => { s.messages = null; WarListBox.setMessages('fr', { listBoxSelectAll: 'Tout choisir', listBoxClear: 'Effacer', listBoxSearch: 'Chercher' }); s.locale = 'fr'; });",
  },
);
