import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A06-F04',
  'Tag and label picker',
  'Type a new tag and create it; it is selected.',
  {
    attributes: [
      ['label', 'Tags'],
      ['preset', 'tags'],
      ['multiple', true],
      ['searchable', true],
      ['creatable', true],
      ['indicator', 'checkbox'],
    ],
    setup: ({ s, button }) => {
      s.items = ['bug', 'docs', 'feature'];
      button('Type "urgent"', () => s.search('urgent'));
    },
    code: "s.items = ['bug', 'docs', 'feature'];\nbutton('Type \"urgent\"', () => s.search('urgent'));",
  },
);
