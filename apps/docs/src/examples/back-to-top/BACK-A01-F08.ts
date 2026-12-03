import {
  backToTopDemo,
  backToTopExample,
  backToTopSource,
  choice,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A01-F08',
    title: 'Manual visibility control',
    description:
      'Let the host show or hide the button, overriding scroll logic.',
    expectedBehavior:
      'Forced on or off, the button ignores scrolling; events still fire. Auto follows the scroll again.',
    controls: [choice('visible', 'Visible', 'auto', ['auto', 'true', 'false'])],
    render(target, { visible }) {
      const { root, button } = backToTopDemo(target.ownerDocument, [
        ['threshold', '40'],
      ]);
      if (visible !== 'auto') button.setAttribute('visible', String(visible));
      target.append(root);
    },
  },
  (frame) =>
    backToTopSource(frame, '', [
      ['container', '#panel'],
      ['visible', 'true'],
    ]),
);
