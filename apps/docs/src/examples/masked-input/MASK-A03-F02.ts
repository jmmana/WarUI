import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A03-F02',
  'Dates and times',
  'Date, time and combined fields follow the locale order and refuse impossible values.',
  {
    fields: [
      [
        ['label', 'Date'],
        ['preset', 'date'],
        ['lang', 'en-US'],
      ],
      [
        ['label', 'Time'],
        ['preset', 'time'],
      ],
      [
        ['label', 'Date and time'],
        ['preset', 'datetime'],
        ['lang', 'de-DE'],
      ],
    ],
    readout: ([f]) =>
      `value=${f!.value} valid=${f!.errors.length === 0 && f!.maskComplete} ${f!.errors.join()}`,
    check: { type: '02302030', expect: 'That date does not exist' },
  },
);
