import {
  backToTopDemo,
  backToTopExample,
  backToTopSource,
  actionButton,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A05-F05',
    title: 'Text alternative',
    description: 'Read a concise description of the current scroll position.',
    expectedBehavior: 'Request a text summary of the current position.',
    controls: [],
    render(target) {
      const { root, button, status } = backToTopDemo(target.ownerDocument, [
        ['threshold', '40'],
      ]);
      root.append(
        actionButton(target.ownerDocument, 'Describe position', () => {
          status.textContent = button.describe();
        }),
      );
      target.append(root);
    },
  },
  (frame) =>
    backToTopSource(frame, '', [
      ['text-alternative', 'Current reading position'],
    ]),
);
