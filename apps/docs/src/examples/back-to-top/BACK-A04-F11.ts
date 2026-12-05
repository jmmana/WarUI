import { backToTopDemo, backToTopExample, backToTopSource, actionButton } from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A04-F11',
    title: 'Events and imperative API',
    description: 'Call safe methods and inspect completion events.',
    expectedBehavior: 'Show, hide or scroll the button and read the event status.',
    controls: [],
    render(target) {
      const { root, button, result } = backToTopDemo(target.ownerDocument, [['threshold', '40']]);
      root.append(
        actionButton(target.ownerDocument, 'Show', () => button.show()),
        actionButton(target.ownerDocument, 'Hide', () => button.hide()),
        actionButton(target.ownerDocument, 'Scroll to top', () => { void button.scrollToTop(); }),
      );
      result.textContent = 'Use a control to invoke the API.';
      target.append(root);
    },
  },
  (frame) => backToTopSource(frame, '', [['threshold', '40']]),
);
