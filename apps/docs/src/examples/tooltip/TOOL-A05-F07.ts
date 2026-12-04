import { integrationExample } from '../../lib/tooltip-integration-example.js';
import { demo, numeric } from '../../lib/tooltip-example.js';

export default integrationExample(
  {
    featureId: 'TOOL-A05-F07',
    title: 'Ellipsis and overflow',
    description: 'Clamp a label and show its full text only when truncated.',
    expectedBehavior:
      'Narrow the label and focus or hover it. Adding space or lines removes the tip once the text fits.',
    controls: [
      numeric('width', 'Width', 150, 90, 400),
      numeric('lines', 'Lines', 1, 1, 4),
    ],
    render(target, { width, lines }) {
      const { button, tip } = demo(target);
      const label = button('Quarterly forecast for international customers');
      const tooltip = tip(label, {
        pattern: 'ellipsis',
        lines: Number(lines),
        openDelay: 0,
      });
      tooltip.style.cssText = `display:block;width:${Number(width)}px`;
    },
  },
  '<button type="button">Quarterly forecast for international customers</button>',
  [
    ['pattern', 'ellipsis'],
    ['lines', '2'],
  ],
  '',
  '<div style="width:10rem">{tooltip}</div>',
);
