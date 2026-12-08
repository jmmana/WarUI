import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A05-F04',
  'Custom mask tokens',
  'H accepts hexadecimal digits only: type a colour.',
  {
    attributes: [['mask', '\\#HHHHHH']],
    properties: () => ({ maskTokens: { H: /[0-9a-f]/i } }),
  },
);
