import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A06-F03',
  'Custom filter and ranking',
  'Search finds synonyms through keywords.',
  {
    attributes: [['searchable', true]],
    setup: ({ drop }) => {
      drop.items = [
        { id: 'del', label: 'Delete', keywords: ['remove', 'trash'] },
        { id: 'ren', label: 'Rename', keywords: ['title'] },
      ];
    },
    code: "drop.items = [{ id: 'del', label: 'Delete', keywords: ['remove', 'trash'] }, { id: 'ren', label: 'Rename', keywords: ['title'] }];",
  },
);
