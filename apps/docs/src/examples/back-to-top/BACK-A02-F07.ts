import {
  backToTopDemo,
  backToTopExample,
  backToTopSource,
  choice,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A02-F07',
    title: 'Update the address hash',
    description: 'Clear or set the URL hash after the scroll, without a jump.',
    expectedBehavior:
      'After the scroll completes the address bar hash is cleared, set to the target id, or left alone.',
    controls: [choice('mode', 'Hash mode', 'clear', ['keep', 'clear', 'set'])],
    render(target, { mode }) {
      const { root, panel, button, result } = backToTopDemo(
        target.ownerDocument,
        [
          ['threshold', '40'],
          ['hash-mode', String(mode)],
        ],
      );
      const heading = target.ownerDocument.createElement('h3');
      heading.id = 'war-back-to-top-demo-hash';
      heading.textContent = 'Start of the content';
      panel.prepend(heading);
      button.setAttribute('target', '#war-back-to-top-demo-hash');
      button.addEventListener('war-scroll-end', () => {
        result.textContent += ` - hash: "${target.ownerDocument.defaultView?.location.hash ?? ''}"`;
      });
      target.append(root);
    },
  },
  (frame) =>
    backToTopSource(frame, '', [
      ['container', '#panel'],
      ['hash-mode', 'clear'],
    ]),
);
