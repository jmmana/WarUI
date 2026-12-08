import {
  check,
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';

export default countdownExample(
  {
    featureId: 'COUN-A02-F12',
    title: 'Compact and inline modes',
    description:
      'compact sits inside text and buttons, drops leading zero units and follows the surrounding font size.',
    expectedBehavior: 'The timer reads inline within a sentence.',
    controls: [check('compact', 'Compact', true)],
    render(target, v) {
      const doc = target.ownerDocument;
      const p = doc.createElement('p');
      p.append(
        'Offer ends in ',
        countdown(doc, '', [
          ['duration', '5m'],
          ['units', 'm,s'],
          ...(v.compact ? ([['compact', true]] as const) : []),
          ['autostart', true],
        ]),
        ' - hurry.',
      );
      target.append(p);
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '5m'],
      ['compact', true],
    ]),
);
