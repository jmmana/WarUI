import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A06-F02',
  'Settings and toggle list',
  'Settings rows toggle their values.',
  {
    attributes: [
      ['label', 'Notifications'],
      ['preset', 'settings'],
    ],
    setup: ({ s }) => {
      s.items = [
        { value: 'mail', text: 'Email', checked: true },
        { value: 'push', text: 'Push' },
        { value: 'sms', text: 'SMS' },
      ];
    },
    code: "s.items = [{ value: 'mail', text: 'Email', checked: true }, { value: 'push', text: 'Push' }, { value: 'sms', text: 'SMS' }];",
  },
);
