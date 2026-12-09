import {
  choice,
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';

export default countdownExample(
  {
    featureId: 'COUN-A02-F11',
    title: 'Warning and urgency styling',
    description:
      'warning-at and danger-at (durations) set data-urgency so the colour changes in the last stretch.',
    expectedBehavior: 'The timer turns warning, then danger colour.',
    controls: [
      choice('warning-at', 'Warning at', '20s', ['10s', '20s', '30s']),
    ],
    render(target, v) {
      target.append(
        countdown(target.ownerDocument, '', [
          ['duration', '40s'],
          ['units', 'm,s'],
          ['warning-at', String(v['warning-at'])],
          ['danger-at', '10s'],
          ['autostart', true],
        ]),
      );
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '40s'],
      ['warning-at', '20s'],
      ['danger-at', '10s'],
    ]),
);
