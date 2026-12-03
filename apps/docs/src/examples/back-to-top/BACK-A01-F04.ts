import {
  backToTopDemo,
  backToTopExample,
  backToTopSource,
  choice,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A01-F04',
    title: 'Fade and slide transitions',
    description: 'Animate appearance with fade, slide or scale.',
    expectedBehavior:
      'The button animates in and out with the chosen transition and appears instantly under reduced motion.',
    controls: [
      choice('transition', 'Transition', 'fade', [
        'fade',
        'slide',
        'scale',
        'none',
      ]),
    ],
    render(target, { transition }) {
      const { root } = backToTopDemo(target.ownerDocument, [
        ['threshold', '40'],
        ['transition', String(transition)],
      ]);
      target.append(root);
    },
  },
  (frame) =>
    backToTopSource(frame, '', [
      ['container', '#panel'],
      ['transition', 'slide'],
    ]),
);
