import { backToTopDemo, backToTopExample, backToTopSource, choice } from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A04-F01',
    title: 'Tooltip and hint',
    description: 'Show a hint when the button receives focus or pointer hover.',
    expectedBehavior: 'Focus or hover the button; the hint appears after the selected delay.',
    controls: [choice('delay', 'Delay', '300', ['0', '300', '800'])],
    render(target, { delay }) {
      const { root, button } = backToTopDemo(target.ownerDocument, [['threshold', '40'], ['tooltip', 'Return to the top'], ['tooltip-delay-ms', String(delay)]]);
      button.showLabel = true;
      target.append(root);
    },
  },
  (frame) => backToTopSource(frame, '', [['tooltip', 'Return to the top'], ['tooltip-delay-ms', '300']]),
);
