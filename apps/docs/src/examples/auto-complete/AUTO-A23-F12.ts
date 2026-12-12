import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
const people = [
  { id: 'ada', name: 'Ada Lovelace' },
  { id: 'grace', name: 'Grace Hopper' },
];

export default warAutocompleteExample(
  'AUTO-A23-F12',
  'Change Events with Key and Text Payloads',
  'war-change carries the value; before-select can veto or transform it.',
  [['value', 'ada']],
  {
    setup: (f) => {
      f.options = people;
      f.textField = 'name';
      f.valueField = 'id';
      f.addEventListener('war-change', (e) =>
        console.info((e as CustomEvent).detail),
      );
    },
  },
);
