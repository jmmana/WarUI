import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A24-F03',
  'Safe structured option templates',
  'A template value containing markup is shown as text, never parsed.',
  [],
  {
    setup: (f) => {
      f.options = [{ id: 1, name: '<b onclick=alert(1)>Bold</b>' }];
      f.textField = 'name';
      f.optionTemplate = (c) => `<${c.label}>`;
    },
  },
);
