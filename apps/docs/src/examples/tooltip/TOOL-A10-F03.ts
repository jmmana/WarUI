import { integrationExample } from '../../lib/tooltip-integration-example.js';
import { choice, demo } from '../../lib/tooltip-example.js';

export default integrationExample(
  {
    featureId: 'TOOL-A10-F03',
    title: 'Angular integration',
    description:
      'The Angular binding sets inputs and listens to outputs, with or without zones.',
    expectedBehavior:
      'Change the bound text: the output counter counts content changes.',
    controls: [choice('binding', 'Bound text', 'first', ['first', 'second'])],
    render(target, { binding }) {
      const { stage, button, tip, output } = demo(target);
      const log = output('Log: waiting');
      const tooltip = tip(button('Angular trigger'), {
        content: String(binding),
        openDelay: 0,
      });
      let changes = 0;
      tooltip.addEventListener('war-content-change', () => {
        changes += 1;
        log.textContent = `Output (contentChange) fired ${changes} time(s)`;
      });
      tooltip.content = `${String(binding)} text`;
      log.textContent = `Bound content: ${tooltip.content}`;
    },
  },
  '<button type="button">Trigger</button>',
  [['content', 'Tooltip text']],
  "tip.addEventListener('war-content-change', () => this.changes++);",
);
