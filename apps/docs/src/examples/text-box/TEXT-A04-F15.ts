import { addActions } from '../../lib/text-box-demo.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A04-F15',
  'Server-Error Injection',
  'Simulate a server answer that marks the field as taken.',
  {
    attributes: [['default-value', 'ada']],
    setup(field) {
      addActions(field, [
        [
          'Server says taken',
          (box) => {
            box.errorText = 'That name is already taken.';
          },
        ],
        [
          'Clear server error',
          (box) => {
            box.errorText = '';
          },
        ],
      ]);
    },
  },
);
