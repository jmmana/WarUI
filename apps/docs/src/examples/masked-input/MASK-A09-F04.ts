import { maskedDemo, part } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A09-F04',
  'Dates in other calendars',
  'A typed date is written out in the chosen calendar and locale.',
  {
    fields: [
      [
        ['preset', 'date'],
        ['preview', '{date}'],
        ['lang', 'en-US'],
        ['time-zone', 'UTC'],
      ],
    ],
    controls: [
      {
        name: 'calendar',
        label: 'Calendar',
        type: 'select',
        default: 'islamic-umalqura',
        options: ['gregory', 'islamic-umalqura', 'buddhist', 'japanese'].map(
          (v) => ({ value: v, label: v }),
        ),
      },
    ],
    props: (v) => ({ calendar: String(v['calendar']) }),
    readout: ([f]) => part(f!, 'preview'),
    check: { type: '12082026', expect: /14\d\d|AH/ },
  },
);
