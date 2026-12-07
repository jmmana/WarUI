import {
  choice,
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';

export default countdownExample(
  {
    featureId: 'COUN-A02-F07',
    title: 'Digit flip and roll animation',
    description:
      'digit-animation animates changing digits with a roll or flip; reduced motion shows no animation and the duration is the --war-countdown-animation-duration token.',
    expectedBehavior: 'Digits animate on every change.',
    controls: [
      choice('digit-animation', 'Animation', 'roll', ['none', 'roll', 'flip']),
    ],
    render(target, v) {
      target.append(
        countdown(target.ownerDocument, '', [
          ['duration', '1m'],
          ['units', 'm,s'],
          ['digit-animation', String(v['digit-animation'])],
          ['autostart', true],
        ]),
      );
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '1m'],
      ['units', 'm,s'],
      ['digit-animation', 'roll'],
    ]),
);
