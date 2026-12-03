import {
  backToTopDemo,
  backToTopExample,
  backToTopSource,
  check,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A03-F06',
    title: 'Extended button on hover',
    description: 'The compact icon expands to show its label.',
    expectedBehavior:
      'Hover or focus the button: it expands to icon plus text and collapses again. Touch devices keep the compact form.',
    controls: [check('expand', 'Expand on hover', true)],
    render(target, { expand }) {
      const { root } = backToTopDemo(target.ownerDocument, [
        ['threshold', '40'],
        ...(expand === true ? ([['expand-on-hover', true]] as const) : []),
      ]);
      target.append(root);
    },
  },
  (frame) => backToTopSource(frame, '', [['expand-on-hover', true]]),
);
