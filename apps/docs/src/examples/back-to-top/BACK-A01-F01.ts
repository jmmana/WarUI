import {
  backToTopDemo,
  backToTopExample,
  backToTopSource,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A01-F01',
    title: 'Scroll threshold',
    description:
      'Show the button after a distance in pixels or percent of the scrollable height.',
    expectedBehavior:
      'The button is hidden near the top and appears once the panel is scrolled past the threshold; invalid values fall back to 300px.',
    controls: [
      {
        name: 'threshold',
        label: 'Threshold (px)',
        type: 'number',
        default: 120,
        min: 0,
        max: 600,
      },
    ],
    render(target, { threshold }) {
      const { root } = backToTopDemo(target.ownerDocument, [
        ['threshold', String(threshold)],
      ]);
      target.append(root);
    },
  },
  (frame) =>
    backToTopSource(frame, '', [
      ['container', '#panel'],
      ['threshold', '120'],
    ]),
);
