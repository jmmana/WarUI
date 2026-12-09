import { maskedDemo, part } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A09-F07',
  'Plural-aware remaining count',
  'The count of characters left uses the plural form of the locale.',
  {
    fields: [
      [
        ['mask', '999999'],
        ['lang', 'pl-PL'],
      ],
    ],
    props: () => ({
      remainingMessages: {
        one: 'Został {count} znak',
        few: 'Zostały {count} znaki',
        many: 'Zostało {count} znaków',
        other: 'Zostało {count} znaku',
      },
    }),
    readout: ([f]) => part(f!, 'remaining'),
    check: { type: '1', expect: 'Zostało 5 znaków' },
  },
);
