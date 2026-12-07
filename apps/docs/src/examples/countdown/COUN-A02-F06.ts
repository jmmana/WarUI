import {
  choice,
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';

export default countdownExample(
  {
    featureId: 'COUN-A02-F06',
    title: 'Custom format templates',
    description:
      'template accepts tokens d, h, m, s (doubled to pad) and S, SS, SSS; [text] is literal and unknown letters are left alone.',
    expectedBehavior: 'The text follows the chosen template.',
    controls: [
      choice('template', 'Template', 'hh:mm:ss.S', [
        'hh:mm:ss.S',
        'm [min] s [sec]',
        'd [days] hh:mm',
      ]),
    ],
    render(target, v) {
      target.append(
        countdown(target.ownerDocument, '', [
          ['duration', '90m'],
          ['template', String(v.template)],
          ['autostart', true],
        ]),
      );
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '90m'],
      ['template', 'hh:mm:ss.S'],
    ]),
);
