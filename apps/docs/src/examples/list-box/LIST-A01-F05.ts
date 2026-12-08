import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A01-F05',
  'Disabled and read-only options',
  'Disabled options explain why; a read-only list shows the selection but cannot change it.',
  {
    attributes: [
      ['label', 'Plan'],
      ['value', 'free'],
    ],
    setup: ({ s, button }) => {
      s.items = [
        { value: 'free', text: 'Free' },
        {
          value: 'pro',
          text: 'Pro',
          disabled: true,
          disabledReason: 'Needs a paid account',
        },
        { value: 'team', text: 'Team' },
      ];
      button('Read only', () => {
        s.readOnly = !s.readOnly;
      });
    },
    code: "s.items = [{ value: 'free', text: 'Free' }, { value: 'pro', text: 'Pro', disabled: true, disabledReason: 'Needs a paid account' }, { value: 'team', text: 'Team' }];\nbutton('Read only', () => { s.readOnly = !s.readOnly; });",
  },
);
