import { backToTopDemo, backToTopExample, backToTopSource, actionButton } from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A05-F12',
    title: 'Describe recent changes',
    description: 'Summarize changes since the last visibility or completed scroll update.',
    expectedBehavior: 'Show or hide the control, then request a plain-language summary.',
    controls: [],
    render(target) {
      const { root, button, status } = backToTopDemo(target.ownerDocument, [['threshold', '40']]);
      root.append(
        actionButton(target.ownerDocument, 'Show', () => button.show()),
        actionButton(target.ownerDocument, 'Hide', () => button.hide()),
        actionButton(target.ownerDocument, 'Describe changes', () => { status.textContent = button.describeChanges(); }),
      );
      target.append(root);
    },
  },
  (frame) => backToTopSource(frame, '', [['threshold', '40']]),
);
