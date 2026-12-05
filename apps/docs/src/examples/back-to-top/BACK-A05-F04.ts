import { backToTopDemo, backToTopExample, backToTopSource, actionButton, choice } from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A05-F04',
    title: 'Screen-reader announcements',
    description: 'Send concise plain-text messages through a configurable live region.',
    expectedBehavior: 'Select an urgency level and request an announcement.',
    controls: [choice('level', 'Urgency', 'polite', ['off', 'polite', 'assertive'])],
    render(target, { level }) {
      const { root, button, status } = backToTopDemo(target.ownerDocument, [['threshold', '40'], ['announce-level', String(level)]]);
      root.append(actionButton(target.ownerDocument, 'Announce current position', () => button.announce(button.describe())));
      button.addEventListener('war-announce', (event) => {
        status.textContent = (event as CustomEvent<{ message: string }>).detail.message;
      });
      target.append(root);
    },
  },
  (frame) => backToTopSource(frame, '', [['announce-level', 'polite']]),
);
