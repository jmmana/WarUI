import { backToTopDemo, backToTopExample, backToTopSource, choice } from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A05-F02',
    title: 'Keyboard map',
    description: 'Expose the native activation, navigation, dismissal and optional shortcut keys.',
    expectedBehavior: 'Choose a shortcut and activate it outside the text field.',
    controls: [choice('shortcut', 'Shortcut', 'Alt+Home', ['Alt+Home', 'Control+Home'])],
    render(target, { shortcut }) {
      const { root, button } = backToTopDemo(target.ownerDocument, [['threshold', '40'], ['shortcut', String(shortcut)]]);
      const map = target.ownerDocument.createElement('p');
      map.textContent = `Enter / Space: activate · Tab: navigate · Escape: dismiss · ${shortcut}: return to top`;
      root.append(map);
      button.showLabel = true;
      target.append(root);
    },
  },
  (frame) => backToTopSource(frame, '', [['shortcut', 'Alt+Home']]),
);
