import {
  choice,
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';

export default countdownExample(
  {
    featureId: 'COUN-A02-F10',
    title: 'Finished and expired state',
    description:
      'finished-text (or a slot="finished" child) replaces the value when time ends, and data-state exposes finished.',
    expectedBehavior:
      'After a few seconds the message "Started" replaces the digits.',
    controls: [
      choice('finished-text', 'Message', 'Started', ['Started', 'Time is up']),
    ],
    render(target, v) {
      target.append(
        countdown(target.ownerDocument, '', [
          ['duration', '5s'],
          ['finished-text', String(v['finished-text'])],
          ['autostart', true],
        ]),
      );
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '5s'],
      ['finished-text', 'Started'],
    ]),
);
