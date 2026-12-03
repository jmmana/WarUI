import {
  backToTopDemo,
  backToTopExample,
  backToTopSource,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A02-F01',
    title: 'Smooth scroll to top',
    description:
      'Animate the return at a chosen duration; reduced motion jumps instantly.',
    expectedBehavior:
      'Activating the button animates over the chosen time and the status line reports completed.',
    controls: [
      {
        name: 'speed',
        label: 'Duration (ms)',
        type: 'number',
        default: 600,
        min: 0,
        max: 3000,
      },
    ],
    render(target, { speed }) {
      const { root } = backToTopDemo(target.ownerDocument, [
        ['threshold', '40'],
        ['duration-ms', String(speed)],
      ]);
      target.append(root);
    },
  },
  (frame) =>
    backToTopSource(frame, '', [
      ['container', '#panel'],
      ['duration-ms', '600'],
    ]),
);
