import {
  backToTopDemo,
  backToTopExample,
  backToTopSource,
  choice,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A02-F03',
    title: 'Easing curves',
    description: 'Pick a named curve or a custom cubic-bezier.',
    expectedBehavior:
      'The same distance is covered with a different acceleration for each curve; invalid curves use ease-in-out.',
    controls: [
      choice('curve', 'Easing', 'ease-in-out', [
        'linear',
        'ease-in',
        'ease-out',
        'ease-in-out',
        'cubic-bezier(0.2, 0.9, 0.3, 1.4)',
        'invalid',
      ]),
    ],
    render(target, { curve }) {
      const { root } = backToTopDemo(target.ownerDocument, [
        ['threshold', '40'],
        ['duration-ms', '1200'],
        ['easing', String(curve)],
      ]);
      target.append(root);
    },
  },
  (frame) =>
    backToTopSource(frame, '', [
      ['container', '#panel'],
      ['duration-ms', '1200'],
      ['easing', 'cubic-bezier(0.2, 0.9, 0.3, 1)'],
    ]),
);
