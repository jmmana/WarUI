import {
  backToTopDemo,
  backToTopExample,
  backToTopSource,
  choice,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A01-F11',
    title: 'Mobile browser bar handling',
    description: 'Keep thresholds stable while mobile address bars collapse.',
    expectedBehavior:
      'In stable mode the viewport height used for percentages never shrinks, so the button does not flicker.',
    controls: [
      choice('mode', 'Viewport mode', 'stable', ['layout', 'visual', 'stable']),
    ],
    render(target, { mode }) {
      const { root } = backToTopDemo(target.ownerDocument, [
        ['threshold', '50%'],
        ['viewport-mode', String(mode)],
      ]);
      target.append(root);
    },
  },
  (frame) =>
    backToTopSource(frame, '', [
      ['threshold', '50%'],
      ['viewport-mode', 'stable'],
    ]),
);
