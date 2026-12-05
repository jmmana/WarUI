import { backToTopDemo, backToTopExample, backToTopSource } from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A05-F06',
    title: 'Section position semantics',
    description: 'Expose the current heading position within the article.',
    expectedBehavior: 'Navigate headings and inspect position-in-set and set-size semantics.',
    controls: [],
    render(target) {
      const { root, panel, button } = backToTopDemo(target.ownerDocument, [['threshold', '40'], ['sections', 'h2']]);
      for (let index = 1; index <= 4; index++) {
        const heading = target.ownerDocument.createElement('h2');
        heading.textContent = `Chapter ${index}`;
        panel.append(heading);
      }
      target.append(root);
      button.nextSection();
    },
  },
  (frame) => backToTopSource(frame, '', [['sections', 'h2']]),
);
