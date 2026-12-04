import {
  check,
  numeric,
  demo,
  tooltipExample,
  tooltipSource,
} from '../../lib/tooltip-example.js';
export default tooltipExample(
  {
    featureId: 'TOOL-A02-F02',
    title: 'Auto flip and shift',
    description:
      'Adjust the side and position when a scroll boundary leaves little room.',
    expectedBehavior:
      'Scroll the button near the upper edge. Flip moves the hint below it and the padding keeps it inside.',
    controls: [
      check('flip', 'Flip', true),
      check('shift', 'Shift', true),
      numeric('padding', 'Edge padding (px)', 12, 0, 32),
    ],
    render(target, { flip, shift, padding }) {
      const { stage, doc, button, tip } = demo(target);
      const scroller = doc.createElement('section');
      scroller.style.cssText =
        'height:9rem;overflow:auto;width:19rem;max-width:100%;border:1px solid currentColor';
      const inner = doc.createElement('div');
      inner.style.cssText = 'height:14rem;padding-top:3rem';
      scroller.append(inner);
      stage.append(scroller);
      tip(
        button('Near the edge'),
        {
          content: 'Flip below or shift toward the centre',
          open: true,
          boundary: scroller,
          flip: flip === true,
          shift: shift === true,
          padding: Number(padding),
          fallbackPlacements: 'bottom right left',
        },
        inner,
      );
    },
  },
  (frame) =>
    tooltipSource(frame, '<button>Near the edge</button>', [
      ['boundary', 'clippingAncestors'],
      ['fallback-placements', 'bottom right left'],
      ['content', 'Try the next side'],
    ]),
);
