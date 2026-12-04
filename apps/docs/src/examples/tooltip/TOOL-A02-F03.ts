import {
  check,
  numeric,
  demo,
  tooltipExample,
  tooltipSource,
} from '../../lib/tooltip-example.js';
export default tooltipExample(
  {
    featureId: 'TOOL-A02-F03',
    title: 'Offset and gap',
    description: 'Change spacing on the two axes independently.',
    expectedBehavior:
      'Move the slider to change the gap. Enabling the arrow adds clearance.',
    controls: [
      check('arrow', 'Add arrow', true),
      numeric('offset', 'Cross-axis offset (px)', 0, -30, 30),
    ],
    render(target, { arrow, offset }) {
      const { doc, stage, button, tip } = demo(target);
      const hint = tip(button('Export'), {
        arrow: arrow === true,
        offset: Number(offset),
        open: true,
        content: 'Export current results',
      });
      const label = doc.createElement('label');
      label.textContent = 'Gap (px) ';
      const slider = doc.createElement('input');
      slider.type = 'range';
      slider.min = '-12';
      slider.max = '48';
      slider.value = '8';
      slider.addEventListener('input', () => {
        hint.gap = slider.valueAsNumber;
      });
      label.append(slider);
      stage.append(label);
    },
  },
  (frame) =>
    tooltipSource(frame, '<button>Export</button>', [
      ['gap', '12'],
      ['offset', '-6'],
      ['arrow', true],
      ['content', 'Export current results'],
    ]),
);
