import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A20-F22',
  'Custom item templates per suggestion source',
  'sectionTemplates renders pinned, recent and popular items differently; sectionHeaderTemplate styles the headers.',
  [],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Beta'];
      f.emptyQuery = { pinned: ['Alpha'], popular: ['Beta'] };
      f.sectionTemplates = {
        pinned: (i) => '★ ' + i.text,
        popular: (i) => '↗ ' + i.text,
      };
      f.sectionHeaderTemplate = (s) => s.label + ' (' + String(s.count) + ')';
    },
  },
);
