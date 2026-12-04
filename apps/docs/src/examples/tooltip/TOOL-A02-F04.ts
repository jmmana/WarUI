import {
  check,
  choice,
  numeric,
  demo,
  tooltipExample,
  tooltipSource,
} from '../../lib/tooltip-example.js';
export default tooltipExample(
  {
    featureId: 'TOOL-A02-F04',
    title: 'Arrow shape and size',
    description: 'Point to the trigger with a triangle or diamond.',
    expectedBehavior:
      'Switch the arrow off or change its shape and size. It stays aligned to the trigger.',
    controls: [
      check('arrow', 'Show arrow', true),
      choice('shape', 'Shape', 'triangle', ['triangle', 'diamond']),
      numeric('size', 'Arrow size (px)', 12, 4, 24),
    ],
    render(target, { arrow, shape, size }) {
      const { button, tip } = demo(target);
      tip(button('Review the complete plan'), {
        content: 'Open review',
        open: true,
        placement: 'bottom-start',
        arrow: arrow === true,
        arrowShape: shape === 'diamond' ? 'diamond' : 'triangle',
        arrowSize: Number(size),
      });
    },
  },
  (frame) =>
    tooltipSource(frame, '<button>Review the complete plan</button>', [
      ['arrow', true],
      ['arrow-size', '12'],
      ['arrow-shape', 'triangle'],
      ['placement', 'bottom-start'],
      ['content', 'Open review'],
    ]),
);
