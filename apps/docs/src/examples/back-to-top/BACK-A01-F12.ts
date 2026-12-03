import {
  backToTopDemo,
  backToTopExample,
  backToTopSource,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A01-F12',
    title: 'Visibility events',
    description: 'Listen to war-visibility-change with reason and position.',
    expectedBehavior:
      'The status line under the panel reports each change with its reason and scroll position, at most once per frame.',
    controls: [
      {
        name: 'threshold',
        label: 'Threshold (px)',
        type: 'number',
        default: 80,
        min: 0,
        max: 400,
      },
    ],
    render(target, { threshold }) {
      const { root } = backToTopDemo(target.ownerDocument, [
        ['threshold', String(threshold)],
      ]);
      target.append(root);
    },
  },
  (frame) => backToTopSource(frame, '', [['container', '#panel']]),
);
