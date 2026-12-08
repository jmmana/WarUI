import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A04-F10',
  'Custom Synchronous Validators',
  'The validator rejects names that contain digits.',
  {
    attributes: [['default-value', 'abc1']],
    properties: () => ({
      validate: (value: string) =>
        /\d/.test(value) ? 'No digits allowed.' : '',
    }),
  },
);
