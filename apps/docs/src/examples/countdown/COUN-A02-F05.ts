import {
  choice,
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';

export default countdownExample(
  {
    featureId: 'COUN-A02-F05',
    title: 'Human-readable text format',
    description:
      'format="text" writes a localised phrase such as 2 hours, 5 minutes remaining.',
    expectedBehavior: 'The timer reads as a sentence.',
    controls: [choice('format', 'Format', 'text', ['text', 'units', 'clock'])],
    render(target, v) {
      target.append(
        countdown(target.ownerDocument, '', [
          ['duration', '125m'],
          ['format', String(v.format)],
          ['autostart', true],
        ]),
      );
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '125m'],
      ['format', 'text'],
    ]),
);
