import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A03-F09',
  'Search within groups',
  'Searching a group name keeps the whole group visible.',
  {
    attributes: [
      ['label', 'Search groups'],
      ['searchable', true],
      ['group-field', 'family'],
      ['search-groups', true],
      ['placeholder', 'Try tropical'],
    ],
    setup: ({ s, button }) => {
      button('Query "tropical"', () => s.search('tropical'));
    },
    code: "button('Query \"tropical\"', () => s.search('tropical'));",
  },
);
