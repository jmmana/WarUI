import { backToTopDemo, backToTopExample, backToTopSource, actionButton } from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A05-F03',
    title: 'Predictable focus',
    description: 'Move focus into the control with the host focus method and preserve a clear focus ring.',
    expectedBehavior: 'Use Focus button and confirm keyboard focus lands on the native action.',
    controls: [],
    render(target) {
      const { root, button } = backToTopDemo(target.ownerDocument, [['threshold', '40']]);
      root.append(actionButton(target.ownerDocument, 'Focus back-to-top control', () => button.focus()));
      target.append(root);
    },
  },
  (frame) => backToTopSource(frame, '', [['threshold', '40']]),
);
