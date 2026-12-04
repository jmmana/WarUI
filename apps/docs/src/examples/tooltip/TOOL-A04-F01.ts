import {
  guideExample,
  guideSource,
  demo,
  check,
} from '../../lib/tooltip-guide-example.js';
export default guideExample(
  {
    featureId: 'TOOL-A04-F01',
    title: 'Beacon and hotspot markers',
    description: 'Make a new action discoverable with a focusable hotspot.',
    expectedBehavior:
      'The marker pulses unless reduced motion is enabled. Activate it to open the guide and dismiss it when done.',
    controls: [check('pulse', 'Pulse', true)],
    render(target, { pulse }) {
      const { button, guide } = demo(target);
      guide(button('Export report'), {
        beacon: { label: 'Help with report export', pulse: pulse === true },
        content: 'Export downloads the selected report.',
      });
    },
  },
  (frame) =>
    guideSource(
      frame,
      '<button type="button">Feature</button>',
      [
        ['beacon', true],
        ['content', 'Export downloads the selected report.'],
      ],
      "guide.beacon = { label: 'Help with report export', pulse: true };",
    ),
);
