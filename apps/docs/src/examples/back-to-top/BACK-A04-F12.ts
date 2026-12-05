import { backToTopDemo, backToTopExample, backToTopSource } from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A04-F12',
    title: 'Analytics-free interaction hook',
    description: 'Listen to plain interaction events without built-in tracking.',
    expectedBehavior: 'Activate the button; the local status shows its event payload.',
    controls: [],
    render(target) {
      const { root, button, status } = backToTopDemo(target.ownerDocument, [['threshold', '40']]);
      button.addEventListener('war-interaction', (event) => {
        status.textContent = JSON.stringify((event as CustomEvent).detail);
      });
      target.append(root);
    },
  },
  (frame) => backToTopSource(frame, '', [['threshold', '40']]),
);
