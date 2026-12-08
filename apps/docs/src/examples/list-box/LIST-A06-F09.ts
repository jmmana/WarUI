import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A06-F09',
  'Language and region list',
  'Locales are found by English or native name, in any script, with favourites pinned.',
  {
    attributes: [
      ['label', 'Language'],
      ['preset', 'locales'],
      ['searchable', true],
    ],
    setup: ({ s, button }) => {
      s.items = [
        { value: 'en', text: 'English', native: 'English' },
        { value: 'ar', text: 'Arabic', native: 'العربية' },
        { value: 'ja', text: 'Japanese', native: '日本語' },
        { value: 'el', text: 'Greek', native: 'Ελληνικά' },
      ];
      s.searchFields = ['text', 'native'];
      s.pinned = ['en'];
      button('Search 日本', () => s.search('日本'));
    },
    code: "s.items = [{ value: 'en', text: 'English', native: 'English' }, { value: 'ar', text: 'Arabic', native: 'العربية' }, { value: 'ja', text: 'Japanese', native: '日本語' }, { value: 'el', text: 'Greek', native: 'Ελληνικά' }];\ns.searchFields = ['text', 'native'];\ns.pinned = ['en'];\nbutton('Search 日本', () => s.search('日本'));",
  },
);
