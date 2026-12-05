import { backToTopDemo, backToTopExample, backToTopSource, choice } from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A05-F08',
    title: 'Tooltip by focus or hover',
    description: 'Make hover hints available to keyboard users and dismiss them with Escape.',
    expectedBehavior: 'Focus the button or move the pointer over it; press Escape to dismiss.',
    controls: [choice('focus', 'Show on focus', 'true', ['true', 'false'])],
    render(target, { focus }) {
      const { root, button } = backToTopDemo(target.ownerDocument, [['threshold', '40'], ['tooltip', 'Keyboard and pointer help'], ['show-on-focus', String(focus)]]);
      button.showLabel = true;
      target.append(root);
    },
  },
  (frame) => backToTopSource(frame, '', [['tooltip', 'Keyboard and pointer help'], ['show-on-focus', 'true']]),
);
