import {
  backToTopDemo,
  backToTopExample,
  backToTopSource,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A01-F02',
    title: 'Show on scroll up only',
    description:
      'Show the button only when the reader scrolls upward, with a tolerance against jitter.',
    expectedBehavior:
      'Scrolling down hides the button, scrolling up by more than the tolerance shows it.',
    controls: [
      {
        name: 'tolerance',
        label: 'Tolerance (px)',
        type: 'number',
        default: 8,
        min: 0,
        max: 100,
      },
    ],
    render(target, { tolerance }) {
      const { root } = backToTopDemo(target.ownerDocument, [
        ['show-on-up', true],
        ['threshold', '40'],
        ['up-tolerance-px', String(tolerance)],
      ]);
      target.append(root);
    },
  },
  (frame) =>
    backToTopSource(frame, '', [
      ['container', '#panel'],
      ['show-on-up', true],
      ['up-tolerance-px', '8'],
    ]),
);
