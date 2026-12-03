import {
  check,
  demo,
  tooltipExample,
  tooltipSource,
} from '../../lib/tooltip-example.js';

export default tooltipExample(
  {
    featureId: 'TOOL-A01-F03',
    title: 'Click and toggle trigger',
    description:
      'Toggle a tooltip from a button and optionally combine it with hover.',
    expectedBehavior:
      'Click Help to show or hide the tooltip. Click elsewhere or press Escape to dismiss it. Hover can preview it before a click pins it.',
    controls: [check('hover', 'Preview on hover')],
    render(target, { hover }) {
      const { stage, button, tip } = demo(target);
      tip(button('Help'), {
        trigger: hover ? 'hover click' : 'click',
        content: 'Changes are saved automatically',
      });
      stage.append(button('Outside action'));
    },
  },
  (frame) =>
    tooltipSource(frame, '<button>Help</button>', [
      ['trigger', 'click'],
      ['content', 'Changes are saved automatically'],
    ]),
);
