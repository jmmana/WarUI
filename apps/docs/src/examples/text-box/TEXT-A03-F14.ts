import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A03-F14',
  'Conditional adornment visibility',
  'Send appears only with text; Help only while the field is empty.',
  {
    properties: () => ({
      actions: [
        { name: 'send', label: 'Send', glyph: '➤', when: 'filled' },
        { name: 'help', label: 'Help', glyph: '?', when: 'empty' },
      ],
    }),
  },
);
