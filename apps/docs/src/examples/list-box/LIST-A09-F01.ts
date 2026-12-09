import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A09-F01',
  'Right-to-left mirroring',
  'In right-to-left, marks, indents and text mirror.',
  {
    attributes: [
      ['label', 'الفواكه'],
      ['dir', 'rtl'],
      ['value', 'a'],
      ['multiple', true],
    ],
    setup: ({ s, button }) => {
      s.items = [
        { value: 'a', text: 'تفاح', meta: '12' },
        { value: 'b', text: 'موز', meta: '7' },
      ];
      button('Toggle direction', () => {
        s.dir = s.dir === 'rtl' ? 'ltr' : 'rtl';
      });
    },
    code: "s.items = [{ value: 'a', text: 'تفاح', meta: '12' }, { value: 'b', text: 'موز', meta: '7' }];\nbutton('Toggle direction', () => { s.dir = s.dir === 'rtl' ? 'ltr' : 'rtl'; });",
  },
);
