import {
  demo,
  numeric,
  tooltipExample,
  tooltipSource,
} from '../../lib/tooltip-example.js';

export default tooltipExample(
  {
    featureId: 'TOOL-A01-F01',
    title: 'Hover trigger with delays',
    description:
      'Wait before opening a tooltip and give the pointer time to reach the tooltip.',
    expectedBehavior:
      'Hover over Save. The tooltip opens after the selected delay and stays open while you move onto it.',
    controls: [
      numeric('open', 'Open delay (ms)', 400, 0, 1500),
      numeric('close', 'Close delay (ms)', 200, 0, 1500),
    ],
    render(target, { open, close }) {
      const { button, tip } = demo(target);
      tip(button('Save'), {
        trigger: 'hover',
        content: 'Save the current plan',
        openDelay: Number(open),
        closeDelay: Number(close),
      });
    },
  },
  (frame) =>
    tooltipSource(frame, '<button>Save</button>', [
      ['trigger', 'hover'],
      ['content', 'Save the current plan'],
    ]),
);
