import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A07-F19',
  'Custom chip templates',
  'tagTemplate and tagClass restyle the chips.',
  [['multiple', true]],
  {
    setup: (f) => {
      f.options = countries;
      f.selection = ['Germany', 'Japan'];
      f.tagTemplate = (c) => `# ${c.label}`;
      f.tagClass = () => 'custom';
    },
  },
);
