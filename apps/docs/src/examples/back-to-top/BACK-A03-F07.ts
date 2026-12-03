import {
  backToTopDemo,
  backToTopExample,
  backToTopSource,
  check,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A03-F07',
    title: 'Scroll progress ring',
    description: 'A ring that fills while the reader scrolls.',
    expectedBehavior:
      'The ring around the button fills smoothly as you scroll the panel; it is decorative and hidden from assistive technology.',
    controls: [check('progress', 'Show ring', true)],
    render(target, { progress }) {
      const { root } = backToTopDemo(target.ownerDocument, [
        ['threshold', '40'],
        ...(progress === true ? ([['progress', true]] as const) : []),
      ]);
      target.append(root);
    },
  },
  (frame) => backToTopSource(frame, '', [['progress', true]]),
);
