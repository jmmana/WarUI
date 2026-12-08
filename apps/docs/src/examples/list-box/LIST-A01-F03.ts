import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A01-F03',
  'Item templates',
  'itemTemplate renders each option.',
  {
    setup: ({ s }) => {
      s.itemTemplate = (item, state) =>
        `${state.selected ? '★' : '☆'} ${item.text} — ${item['family']}`;
    },
    code: "s.itemTemplate = (item, state) => `${state.selected ? '★' : '☆'} ${item.text} — ${item['family']}`;",
  },
);
