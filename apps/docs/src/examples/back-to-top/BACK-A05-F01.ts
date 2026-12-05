import { backToTopDemo, backToTopExample, backToTopSource, choice } from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A05-F01',
    title: 'Accessible name and description',
    description: 'Name the native action and describe the current reading position.',
    expectedBehavior: 'Change the label and inspect the linked text alternative.',
    controls: [choice('label', 'Accessible name', 'Back to article', ['Back to article', 'Return to start'])],
    render(target, { label }) {
      const { root, button } = backToTopDemo(target.ownerDocument, [['threshold', '40'], ['label', String(label)]]);
      button.setAttribute('text-alternative', 'Returns the reader to the beginning of the article.');
      target.append(root);
    },
  },
  (frame) => backToTopSource(frame, '', [['label', 'Back to article'], ['text-alternative', 'Returns the reader to the beginning.']]),
);
