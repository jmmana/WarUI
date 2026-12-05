import { backToTopDemo, backToTopExample, backToTopSource } from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A05-F09',
    title: 'Forced-colour contrast',
    description: 'Use system colours and a visible outline in high-contrast mode.',
    expectedBehavior: 'Enable your operating system forced-colour setting to inspect the control.',
    controls: [],
    render(target) {
      const { root, button } = backToTopDemo(target.ownerDocument, [['threshold', '40'], ['tone', 'primary']]);
      button.showLabel = true;
      target.append(root);
    },
  },
  (frame) => backToTopSource(frame, '', [['tone', 'primary']]),
);
