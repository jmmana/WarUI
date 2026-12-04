import {
  demo,
  numeric,
  tooltipExample,
  tooltipSource,
} from '../../lib/tooltip-example.js';

const title = 'Quarterly infrastructure spending forecast';

export default tooltipExample(
  {
    featureId: 'TOOL-A01-F08',
    title: 'Only show for truncated text',
    description:
      'Measure the trigger and reveal its full text when space is insufficient.',
    expectedBehavior:
      'Narrow the trigger and focus or hover over it. Widen it until the whole label fits and the tooltip stays hidden.',
    controls: [numeric('width', 'Trigger width (px)', 135, 80, 480)],
    render(target, { width }) {
      const { button, tip } = demo(target);
      const clipped = button(title);
      clipped.style.cssText = `display:block;width:${Number(width)}px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap`;
      tip(clipped, { onlyWhenTruncated: true, openDelay: 0 });
    },
  },
  (frame) =>
    tooltipSource(
      frame,
      frame === 'react'
        ? `<button style={{ width: 135, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>${title}</button>`
        : `<button style="width:135px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${title}</button>`,
      [['only-when-truncated', true]],
    ),
);
