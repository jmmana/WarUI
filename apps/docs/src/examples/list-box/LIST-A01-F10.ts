import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A01-F10',
  'Dynamic item changes',
  'Changing items updates the list and keeps the selection.',
  {
    attributes: [
      ['label', 'Live list'],
      ['value', 'cherry'],
    ],
    setup: ({ s, log, button }) => {
      let count = 0;
      button('Add item', () =>
        s.add({ value: `new${++count}`, text: `New fruit ${count}` }),
      );
      button('Remove Apple', () => s.removeItem('apple'));
      button('Selection', () => log(s.value));
    },
    code: "let count = 0;\nbutton('Add item', () => s.add({ value: `new${++count}`, text: `New fruit ${count}` }));\nbutton('Remove Apple', () => s.removeItem('apple'));\nbutton('Selection', () => log(s.value));",
  },
);
