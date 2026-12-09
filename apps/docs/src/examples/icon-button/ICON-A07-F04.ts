import {
  check,
  choice,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  number,
  readout,
  row,
} from '../../lib/icon-button-example.js';
import { formatIconButtonDate, iconButtonFirstDay } from '@warlockcode/warui';

export default iconButtonExample(
  {
    featureId: 'ICON-A07-F04',
    title: 'Dates, times and calendars',
    description:
      'formatIconButtonDate() formats absolute and relative dates in the chosen calendar and time zone; the week start follows the region.',
    expectedBehavior: 'Dates change calendar and format.',
    controls: [
      choice('calendar', 'Calendar', 'gregory', [
        'gregory',
        'buddhist',
        'islamic',
        'japanese',
      ]),
      choice('timeZone', 'Time zone', 'UTC', [
        'UTC',
        'Asia/Tokyo',
        'America/Mexico_City',
      ]),
    ],
    render(target, v) {
      void check;
      void choice;
      void number;
      void readout;
      const doc = target.ownerDocument;
      const date = new Date(Date.UTC(2026, 11, 7, 15, 30));
      const opts = {
        locale: 'en-US',
        calendar: String(v.calendar),
        timeZone: String(v.timeZone),
      };
      const btn = iconButton(doc, 'Last sync', [
        ['icon', 'clock'],
        [
          'tooltip',
          formatIconButtonDate(date, { ...opts, dateFormat: 'long' }),
        ],
      ]);
      const log = readout(
        doc,
        `${formatIconButtonDate(date, { ...opts, dateFormat: 'long' })} | ${formatIconButtonDate(new Date(Date.now() - 3 * 3600e3), { ...opts, dateFormat: 'relative' })} | week starts on day ${iconButtonFirstDay('en-US')}`,
      );
      target.append(row(doc, btn), log);
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Last sync'],
      ['icon', 'clock'],
    ]),
);
