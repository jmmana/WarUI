import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A09-F05',
  'Many instances on one page',
  'Fifty independent fields, each with its own state.',
  {
    attributes: [['strength-meter', true]],
    setup: ({ another }) => {
      for (let index = 1; index < 50; index++)
        another({ label: `Account ${index}`, strengthMeter: true });
    },
  },
);
