import { backToTopDemo, backToTopExample, backToTopSource } from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A05-F07',
    title: 'Pointer-free actions',
    description: 'Use keyboard focus and standard button activation for every available action.',
    expectedBehavior: 'Tab to the button or section controls, then press Enter or Space.',
    controls: [],
    render(target) {
      const { root, panel } = backToTopDemo(target.ownerDocument, [['threshold', '40'], ['sections', 'h2']]);
      for (let index = 1; index <= 3; index++) {
        const heading = target.ownerDocument.createElement('h2');
        heading.textContent = `Section ${index}`;
        panel.append(heading);
      }
      target.append(root);
    },
  },
  (frame) => backToTopSource(frame, '', [['sections', 'h2']]),
);
