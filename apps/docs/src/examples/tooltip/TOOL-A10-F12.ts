import { integrationExample } from '../../lib/tooltip-integration-example.js';
import { choice, demo } from '../../lib/tooltip-example.js';
import { warTestUtils } from '@warlockcode/warui';

export default integrationExample(
  {
    featureId: 'TOOL-A10-F12',
    title: 'Testing utilities per framework',
    description:
      'The test helpers hover, focus and assert state and log each action.',
    expectedBehavior:
      'Pick a helper: it performs the action and the log records the result.',
    controls: [
      choice('helper', 'Helper', 'hover', ['hover', 'leave', 'focus', 'blur']),
    ],
    render(target, { helper }) {
      const { stage, button, tip, output } = demo(target);
      const log = output('Log: waiting');
      const trigger = button('Helper target');
      const tooltip = tip(trigger, { content: 'Helped', openDelay: 0 });
      warTestUtils.interact(trigger, String(helper) as 'hover');
      log.textContent = `warTestUtils.interact(trigger, '${String(helper)}') -> open = ${tooltip.getState().open}`;
    },
  },
  '<button type="button">Trigger</button>',
  [['content', 'Tooltip text']],
  "warTestUtils.interact(trigger, 'hover'); warTestUtils.assertOpen(tip);",
);
