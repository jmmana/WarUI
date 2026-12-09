import {
  choice,
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';

export default countdownExample(
  {
    featureId: 'COUN-A02-F01',
    title: 'Days, hours, minutes and seconds units',
    description:
      'units picks the shown units and hide-empty drops leading zero units; digits are zero padded.',
    expectedBehavior: 'Choosing units changes which fields show.',
    controls: [
      choice('units', 'Units', 'd,h,m,s', ['d,h,m,s', 'h,m,s', 'm,s', 's']),
    ],
    render(target, v) {
      target.append(
        countdown(target.ownerDocument, '', [
          ['duration', '2d'],
          ['units', String(v.units)],
          ['autostart', true],
        ]),
      );
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '2d'],
      ['units', 'd,h,m,s'],
      ['hide-empty', true],
    ]),
);
