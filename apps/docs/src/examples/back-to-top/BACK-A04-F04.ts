import { backToTopDemo, backToTopExample, backToTopSource, choice } from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A04-F04',
    title: 'Confirm before scrolling',
    description: 'Ask before leaving a long unsaved form.',
    expectedBehavior: 'Activate the button and choose Continue or Cancel.',
    controls: [choice('confirm', 'Confirmation', 'on', ['on', 'off'])],
    render(target, { confirm }) {
      const { root, button } = backToTopDemo(target.ownerDocument, [['threshold', '40'], ...(confirm === 'on' ? [['confirm', 'true'] as const] : [])]);
      button.showLabel = true;
      target.append(root);
    },
  },
  (frame) => backToTopSource(frame, '', [['confirm', 'true']]),
);
