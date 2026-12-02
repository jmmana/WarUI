import {
  backToTopDemo,
  backToTopExample,
  backToTopSource,
  choice,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A03-F10',
    title: 'Z-index and stacking',
    description: 'Control the layer of the button.',
    expectedBehavior:
      'The select sets the z-index token of the button; the host attribute shows the applied layer.',
    controls: [choice('zIndex', 'Z-index', '10', ['1', '10', '100', '1000'])],
    render(target, { zIndex }) {
      const { root } = backToTopDemo(target.ownerDocument, [
        ['threshold', '40'],
        ['z-index', String(zIndex)],
      ]);
      target.append(root);
    },
  },
  (frame) => backToTopSource(frame, '', [['z-index', '1000']]),
);
