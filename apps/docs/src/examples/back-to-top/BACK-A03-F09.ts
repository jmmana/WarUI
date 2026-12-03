import {
  backToTopDemo,
  backToTopExample,
  backToTopSource,
  check,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A03-F09',
    title: 'Safe areas and viewport units',
    description: 'The button stays clear of notches and system bars.',
    expectedBehavior:
      'On devices with safe areas the button sits inside them; turn the toggle off to place it at the raw edge.',
    controls: [check('safeArea', 'Respect safe areas', true)],
    render(target, { safeArea }) {
      const { root } = backToTopDemo(target.ownerDocument, [
        ['threshold', '40'],
        ['safe-area', safeArea === true ? 'true' : 'false'],
      ]);
      target.append(root);
    },
  },
  (frame) => backToTopSource(frame, '', [['safe-area', 'true']]),
);
