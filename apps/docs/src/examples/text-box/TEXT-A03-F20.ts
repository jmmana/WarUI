import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A03-F20',
  'Minimum input width',
  'Long affixes in a narrow box still leave 8 characters of input.',
  {
    attributes: [
      ['prefix-text', 'https://intranet/'],
      ['default-value', 'page'],
      ['style', 'width: 20rem; --war-textbox-min-input-width: 8ch'],
    ],
  },
);
