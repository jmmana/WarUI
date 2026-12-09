import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A05-F13',
  'Format on blur, parse on focus',
  'Leaving the field adds $; focusing removes it.',
  {
    attributes: [['default-value', '25']],
    properties: () => ({
      formatOnBlur: (v: string) => (v ? '$' + v.replace('$', '') : v),
      parseOnFocus: (v: string) => v.replace('$', ''),
    }),
  },
);
