import {
  backToTopDemo,
  backToTopExample,
  backToTopSource,
  choice,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A03-F01',
    title: 'Corner and edge placement',
    description: 'Place the button in any corner or edge with an offset.',
    expectedBehavior:
      'The button moves to the chosen corner or edge; the offset changes its distance from the edges and safe areas are kept.',
    controls: [
      choice('position', 'Position', 'bottom-end', [
        'bottom-end',
        'bottom-start',
        'top-end',
        'top-start',
        'bottom',
        'top',
        'start',
        'end',
      ]),
      choice('offset', 'Offset (px)', '16', ['0', '8', '16', '32', '64']),
    ],
    render(target, { position, offset }) {
      const { root } = backToTopDemo(target.ownerDocument, [
        ['threshold', '40'],
        ['position', String(position)],
        ['offset', String(offset)],
      ]);
      target.append(root);
    },
  },
  (frame) =>
    backToTopSource(frame, '', [
      ['position', 'top-start'],
      ['offset', '24'],
    ]),
);
