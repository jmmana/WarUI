import { backToTopDemo, backToTopExample, backToTopSource, choice } from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A05-F10',
    title: 'Reduced motion',
    description: 'Follow system motion preferences or choose a motion override.',
    expectedBehavior: 'Choose auto, reduce or full motion and compare the transition.',
    controls: [choice('motion', 'Motion preference', 'auto', ['auto', 'reduce', 'full'])],
    render(target, { motion }) {
      const { root, button } = backToTopDemo(target.ownerDocument, [['threshold', '40'], ['motion', String(motion)], ['transition', 'slide']]);
      button.showLabel = true;
      target.append(root);
    },
  },
  (frame) => backToTopSource(frame, '', [['motion', 'auto'], ['transition', 'slide']]),
);
