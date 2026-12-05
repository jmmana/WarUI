import { backToTopDemo, backToTopExample, backToTopSource, choice } from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A05-F11',
    title: 'Touch and magnification',
    description: 'Keep a large target and readable label at high zoom.',
    expectedBehavior: 'Switch the target sizing and resize the viewport or magnify the page.',
    controls: [choice('targets', 'Touch targets', 'true', ['true', 'false'])],
    render(target, { targets }) {
      const { root, button } = backToTopDemo(target.ownerDocument, [['threshold', '40'], ['touch-targets', String(targets)], ['size', 'md']]);
      button.showLabel = true;
      target.append(root);
    },
  },
  (frame) => backToTopSource(frame, '', [['touch-targets', 'true'], ['size', 'md']]),
);
