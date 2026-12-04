import {
  check,
  choice,
  demo,
  tooltipExample,
  tooltipSource,
} from '../../lib/tooltip-example.js';
export default tooltipExample(
  {
    featureId: 'TOOL-A02-F12',
    title: 'Direction and writing mode',
    description:
      'Compare logical and physical placement in horizontal and vertical text.',
    expectedBehavior:
      'Inline end mirrors in RTL and moves to a vertical edge in vertical text. Physical right stays right.',
    controls: [
      choice('direction', 'Direction', 'ltr', ['ltr', 'rtl']),
      choice('writing', 'Writing mode', 'horizontal-tb', [
        'horizontal-tb',
        'vertical-rl',
        'vertical-lr',
      ]),
      check('physical', 'Use physical right'),
    ],
    render(target, { direction, writing, physical }) {
      const { stage, button, tip } = demo(target);
      stage.style.cssText += ';justify-content:center;min-height:12rem';
      const anchor = button('Logical anchor');
      anchor.dir = String(direction);
      anchor.style.writingMode = String(writing);
      tip(anchor, {
        placement: physical ? 'right' : 'inline-end',
        arrow: true,
        content: 'Tooltip',
        open: true,
      });
    },
  },
  (frame) =>
    tooltipSource(frame, '<button>Logical anchor</button>', [
      ['placement', 'inline-end'],
      ['arrow', true],
      ['content', 'Tooltip'],
    ]),
);
