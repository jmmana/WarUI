import {
  integrationDemo,
  integrationExample,
} from '../../lib/tooltip-integration-example.js';
import { check } from '../../lib/tooltip-example.js';

export default integrationExample(
  {
    featureId: 'TOOL-A05-F12',
    title: 'Testing and placement diagnostics',
    description:
      'Exercise keyboard focus and inspect resolved placement without changing normal tooltip behavior.',
    expectedBehavior:
      'Enable diagnostics and focus the sample. The output shows the placement and Floating UI middleware. Turn diagnostics off to remove the output.',
    controls: [check('debug', 'Show diagnostics', true)],
    async render(target, { debug }) {
      const { tooltipTesting } = await import('@warlockcode/warui');
      const { button, tip, output } = integrationDemo(target);
      const action = button('Debug target');
      const tooltip = tip(action, {
        debug: debug === true,
        content: 'Inspect placement',
      });
      const snapshot = output('Ready');
      button('Simulate keyboard focus', () => {
        tooltipTesting.focus(action);
        tooltipTesting.assertOpen(tooltip);
        snapshot.textContent = 'Tooltip open, focus on target';
      });
    },
  },
  '<button type="button">Debug target</button>',
  [
    ['debug', true],
    ['content', 'Inspect placement'],
  ],
  "const { tooltipTesting } = await import('@warlockcode/warui');\nawait tip.updateComplete;\ntooltipTesting.focus(tip.querySelector('button'));\ntooltipTesting.assertOpen(tip);\nconst state = tip.getState();",
);
