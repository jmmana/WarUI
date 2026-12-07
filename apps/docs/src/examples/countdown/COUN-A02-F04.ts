import {
  choice,
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';

export default countdownExample(
  {
    featureId: 'COUN-A02-F04',
    title: 'Milliseconds and sub-second display',
    description:
      'fraction shows 1 to 3 fraction digits; the update rate is capped (100, 50 or 33 ms) to protect performance.',
    expectedBehavior: 'Tenths or milliseconds tick smoothly.',
    controls: [
      choice('fraction', 'Fraction digits', '1', ['0', '1', '2', '3']),
    ],
    render(target, v) {
      target.append(
        countdown(target.ownerDocument, '', [
          ['duration', '30s'],
          ['units', 'm,s'],
          ['fraction', String(v.fraction)],
          ['autostart', true],
        ]),
      );
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '30s'],
      ['units', 'm,s'],
      ['fraction', '2'],
    ]),
);
