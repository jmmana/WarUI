import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A02-F06',
  'Type-ahead search',
  'Typing letters jumps to the matching option.',
  {
    attributes: [
      ['label', 'Type to jump'],
      ['typeahead-delay', '800'],
    ],
    setup: ({ s, button }) => {
      button('Focus, then type "pe"', () => s.focus());
    },
    code: 'button(\'Focus, then type "pe"\', () => s.focus());',
  },
);
