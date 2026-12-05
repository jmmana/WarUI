import { backToTopDemo, backToTopExample, backToTopSource, choice } from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A04-F03',
    title: 'Next and previous sections',
    description: 'Navigate headings in a long article.',
    expectedBehavior: 'Use the section controls to move through visible headings.',
    controls: [choice('direction', 'Start', 'next', ['next', 'previous'])],
    render(target, { direction }) {
      const { root, panel, button } = backToTopDemo(target.ownerDocument, [['threshold', '40'], ['sections', 'h2']]);
      for (let index = 1; index <= 4; index++) {
        const heading = target.ownerDocument.createElement('h2');
        heading.textContent = `Section ${index}`;
        panel.append(heading);
      }
      button.showLabel = true;
      target.append(root);
      if (direction === 'previous') button.previousSection();
    },
  },
  (frame) => backToTopSource(frame, '', [['sections', 'h2']]),
);
