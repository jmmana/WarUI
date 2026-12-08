import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A03-F03',
  'Custom match function',
  'Your own filter and rank decide what matches and in what order.',
  {
    attributes: [
      ['label', 'Custom match'],
      ['searchable', true],
      ['placeholder', 'Type a colour'],
    ],
    setup: ({ s, button }) => {
      s.filter = (item, query) =>
        String(item['color']).toLowerCase().startsWith(query.toLowerCase());
      s.rank = (item) => String(item.text).length;
      button('Query "yel"', () => s.search('yel'));
    },
    code: "s.filter = (item, query) => String(item['color']).toLowerCase().startsWith(query.toLowerCase());\ns.rank = (item) => String(item.text).length;\nbutton('Query \"yel\"', () => s.search('yel'));",
  },
);
