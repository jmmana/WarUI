import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A02-F01',
  'Input with button',
  'Enter and the joined button both submit.',
  {
    attributes: [
      ['label', 'Subscribe'],
      ['action-label', 'Join'],
    ],
    setup: ({ g, log }) => {
      g.onSubmit = (values) => log(`submitted ${values.value}`);
    },
    code: 'g.onSubmit = (values) => log(`submitted ${values.value}`);',
  },
);
