import {
  integrationDemo,
  integrationExample,
} from '../../lib/tooltip-integration-example.js';
import { check } from '../../lib/tooltip-example.js';

export default integrationExample(
  {
    featureId: 'TOOL-A05-F09',
    title: 'Events and imperative controls',
    description:
      'Open, hide and reposition a tooltip with observable lifecycle events.',
    expectedBehavior:
      'Show the tip, change its content and hide it. The event log shows the committed sequence. Cancel show to see a before-show event without visibility changes.',
    controls: [check('cancel', 'Cancel show')],
    render(target, { cancel }) {
      const { button, tip, output } = integrationDemo(target);
      const status = output('No events yet');
      const tooltip = tip(button('Report'), {
        trigger: 'manual',
        dismissOn: 'escape',
        content: 'First report hint',
      });
      const log: string[] = [];
      for (const name of [
        'before-show',
        'show',
        'position',
        'content-change',
        'before-hide',
        'hide',
      ]) {
        tooltip.addEventListener('war-' + name, (event) => {
          if (name === 'before-show' && cancel === true) event.preventDefault();
          log.push(name);
          status.textContent = log.slice(-8).join(' → ');
        });
      }
      button('Show', () => tooltip.show());
      button('Change content', () => {
        tooltip.content =
          tooltip.content === 'Updated report hint'
            ? 'First report hint'
            : 'Updated report hint';
        tooltip.position();
      });
      button('Hide', () => tooltip.hide());
    },
  },
  '<button type="button">Report</button>',
  [
    ['trigger', 'manual'],
    ['dismiss-on', 'escape'],
    ['content', 'Report hint'],
  ],
  "tip.addEventListener('war-position', event => console.log(event.detail));\ntip.show();",
);
