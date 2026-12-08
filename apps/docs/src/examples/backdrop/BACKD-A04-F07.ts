import {
  backdropDemo,
  backdropExample,
  backdropSource,
  check,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A04-F07',
    title: 'Portal to the body',
    description:
      'portal moves the layer to the body while shown to escape stacking contexts and restores it afterwards.',
    expectedBehavior:
      'Inspect the DOM: the layer lives in the body while open.',
    controls: [check('portal', 'Portal', true)],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const demo = backdropDemo(target, [
        ...(v.portal ? ([['portal', true]] as const) : []),
      ]);
    },
  },
  (frame) => backdropSource(frame, '', [['portal', true]]),
);
