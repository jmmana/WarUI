import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A02-F07',
  'Mobile keyboards and input modes',
  'Each field asks for the matching mobile keyboard and enter key.',
  {
    fields: [
      [
        ['label', 'Card'],
        ['preset', 'card'],
        ['enterkeyhint', 'next'],
      ],
      [
        ['label', 'Phone'],
        ['preset', 'phone'],
      ],
      [
        ['label', 'Code'],
        ['mask', 'aaa999'],
        ['autocapitalize', 'characters'],
        ['inputmode', 'text'],
      ],
    ],
    readout: (f) =>
      f
        .map((x) => `${x.label}:${x.inputElement?.getAttribute('inputmode')}`)
        .join(' '),
    check: { expect: 'Card:numeric Phone:tel Code:text' },
  },
);
