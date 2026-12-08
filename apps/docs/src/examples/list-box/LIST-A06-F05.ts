import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A06-F05',
  'Notification and activity list',
  'Activity items are marked as read or dismissed.',
  {
    attributes: [
      ['label', 'Activity'],
      ['preset', 'activity'],
    ],
    setup: ({ s, button }) => {
      s.items = [
        { value: '1', text: 'Build finished', meta: '2 min' },
        { value: '2', text: 'New comment', meta: '1 h' },
        { value: '3', text: 'Deploy approved', meta: '1 d' },
      ];
      button('markRead("1")', () => s.markRead('1'));
    },
    code: "s.items = [{ value: '1', text: 'Build finished', meta: '2 min' }, { value: '2', text: 'New comment', meta: '1 h' }, { value: '3', text: 'Deploy approved', meta: '1 d' }];\nbutton('markRead(\"1\")', () => s.markRead('1'));",
  },
);
