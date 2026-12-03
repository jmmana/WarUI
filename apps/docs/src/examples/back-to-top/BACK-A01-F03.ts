import {
  backToTopDemo,
  backToTopExample,
  backToTopSource,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A01-F03',
    title: 'Show after a delay',
    description: 'Wait after scrolling stops before the button appears.',
    expectedBehavior:
      'The button appears only after the panel has stopped scrolling for the chosen time; hiding is immediate.',
    controls: [
      {
        name: 'delay',
        label: 'Delay (ms)',
        type: 'number',
        default: 600,
        min: 0,
        max: 3000,
      },
    ],
    render(target, { delay }) {
      const { root } = backToTopDemo(target.ownerDocument, [
        ['threshold', '40'],
        ['delay-ms', String(delay)],
      ]);
      target.append(root);
    },
  },
  (frame) =>
    backToTopSource(frame, '', [
      ['container', '#panel'],
      ['delay-ms', '600'],
    ]),
);
