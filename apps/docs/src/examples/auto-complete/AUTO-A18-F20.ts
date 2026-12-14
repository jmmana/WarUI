import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A18-F20',
  'Alternate-script and transliteration matching',
  'searchAliasesField makes alternate spellings and scripts match.',
  [
    ['searchAliasesField', 'alias'],
    ['textField', 'name'],
    ['valueField', 'id'],
  ],
  {
    setup: (f) => {
      f.options = [
        { id: 'moscow', name: 'Moscow', alias: ['Москва', 'Moskva'] },
        { id: 'athens', name: 'Athens', alias: ['Αθήνα', 'Athina'] },
      ];
    },
  },
);
