import {
  attrs,
  card,
  choice,
  num,
  spinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A02-F07',
    title: 'Speed and easing',
    description:
      'Configures the cycle duration in milliseconds, the easing curve (including `linear` and `steps`), and a speed multiplier.',
    expectedBehavior:
      'The animation speeds up, slows down and changes feel according to duration, speed and easing; reduced motion overrides motion.',
    controls: [
      num('duration', 'Duration (ms)', 1000, 100, 5000),
      choice('easing', 'Easing', 'linear', [
        'linear',
        'ease',
        'ease-in',
        'ease-out',
        'ease-in-out',
        'steps',
      ]),
      num('speed', 'Speed scale', 1, 1, 5),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      target.append(
        card(
          doc,
          spinner(doc, [
            ['size', 'lg'],
            ['label', 'Processing'],
            ...attrs(values, {
              duration: 'duration',
              easing: 'easing',
              speed: 'speed',
            }),
          ]),
        ),
      );
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['duration', '1200'],
      ['easing', 'steps'],
      ['speed', '1'],
      ['label', 'Processing'],
    ]),
);
