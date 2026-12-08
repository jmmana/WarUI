import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A04-F06',
  'Add and remove items',
  'Options are added and removed; Delete removes the active one.',
  {
    attributes: [
      ['label', 'Editable'],
      ['editable', true],
      ['value', 'apple'],
    ],
    setup: ({ s, button }) => {
      let n = 0;
      button('add()', () => s.add({ value: `kiwi${++n}`, text: `Kiwi ${n}` }));
      button('Remove selected', () => {
        if (s.value[0]) s.removeItem(s.value[0]);
      });
    },
    code: "let n = 0;\nbutton('add()', () => s.add({ value: `kiwi${++n}`, text: `Kiwi ${n}` }));\nbutton('Remove selected', () => { if (s.value[0]) s.removeItem(s.value[0]); });",
  },
);
