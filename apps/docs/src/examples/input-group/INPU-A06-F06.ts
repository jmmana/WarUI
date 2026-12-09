import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A06-F06',
  'Server error mapping',
  'Server errors appear on their part and clear when it is edited.',
  {
    attributes: [['label', 'Account']],
    setup: ({ g, button }) => {
      g.inputs = [
        { name: 'user', value: 'admin' },
        { name: 'domain', value: 'example.com' },
      ];
      button('Server reply', () => g.setErrors({ user: 'That user is taken' }));
    },
    code: "g.inputs = [{ name: 'user', value: 'admin' }, { name: 'domain', value: 'example.com' }];\nbutton('Server reply', () => g.setErrors({ user: 'That user is taken' }));",
  },
);
