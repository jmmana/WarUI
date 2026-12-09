import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A05-F07',
  'Responsive and mobile behaviour',
  'On touch screens the list can fall back to the native picker.',
  {
    attributes: [
      ['label', 'Mobile'],
      ['mobile', 'auto'],
      ['value', 'apple'],
    ],
    setup: ({ s, button }) => {
      button('Native picker', () => {
        s.mobile = 'native';
      });
      button('List', () => {
        s.mobile = 'list';
      });
    },
    code: "button('Native picker', () => { s.mobile = 'native'; });\nbutton('List', () => { s.mobile = 'list'; });",
  },
);
