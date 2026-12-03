import {
  backToTopDemo,
  backToTopExample,
  backToTopSource,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A01-F09',
    title: 'Minimum page length',
    description:
      'Never show on content shorter than a multiple of the viewport.',
    expectedBehavior:
      'With a high ratio and short content the button never appears.',
    controls: [
      {
        name: 'ratio',
        label: 'Min page ratio',
        type: 'number',
        default: 3,
        min: 0,
        max: 10,
      },
    ],
    render(target, { ratio }) {
      const { root } = backToTopDemo(
        target.ownerDocument,
        [
          ['threshold', '0'],
          ['min-page-ratio', String(ratio)],
        ],
        8,
      );
      target.append(root);
    },
  },
  (frame) =>
    backToTopSource(frame, '', [
      ['container', '#panel'],
      ['min-page-ratio', '3'],
    ]),
);
