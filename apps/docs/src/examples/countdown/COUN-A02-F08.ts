import {
  choice,
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';

export default countdownExample(
  {
    featureId: 'COUN-A02-F08',
    title: 'Circular and bar progress',
    description:
      'progress adds a ring or bar showing the remaining share of the total time.',
    expectedBehavior: 'The ring or bar shrinks as time passes.',
    controls: [choice('progress', 'Progress', 'ring', ['ring', 'bar', 'none'])],
    render(target, v) {
      target.append(
        countdown(target.ownerDocument, '', [
          ['duration', '1m'],
          ['units', 'm,s'],
          ['progress', String(v.progress)],
          ['autostart', true],
        ]),
      );
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '1m'],
      ['progress', 'ring'],
    ]),
);
