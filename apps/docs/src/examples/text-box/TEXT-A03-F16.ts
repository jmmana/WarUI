import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A03-F16',
  'Focus order of adornment actions',
  'Tab goes from the input to clear and then to actions 1, 2 and 3.',
  {
    attributes: [
      ['clearable', true],
      ['default-value', 'text'],
    ],
    properties: () => ({
      actions: [
        { name: 'third', label: 'Third', glyph: '3', order: 3 },
        { name: 'first', label: 'First', glyph: '1', order: 1 },
        { name: 'second', label: 'Second', glyph: '2', order: 2 },
      ],
    }),
  },
);
