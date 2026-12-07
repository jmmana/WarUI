import { integrationExample } from '../../lib/tooltip-integration-example.js';
import { check, demo } from '../../lib/tooltip-example.js';

export default integrationExample(
  {
    featureId: 'TOOL-A10-F02',
    title: 'React integration',
    description:
      'The React wrapper keeps props and component state in sync in controlled and uncontrolled modes.',
    expectedBehavior:
      'Switch controlled mode: the state panel follows the open state of the tooltip.',
    controls: [check('controlled', 'Controlled open')],
    render(target, { controlled }) {
      const { stage, button, tip, output } = demo(target);
      const log = output('Log: waiting');
      const tooltip = tip(button('React trigger'), {
        content: 'Controlled by state',
        openDelay: 0,
        open: controlled === true,
      });
      const sync = () => {
        log.textContent = `State: open = ${tooltip.getState().open}`;
      };
      tooltip.addEventListener('war-show', sync);
      tooltip.addEventListener('war-hide', sync);
      sync();
    },
  },
  '<button type="button">Trigger</button>',
  [['content', 'Tooltip text']],
  "tip.addEventListener('war-show', () => setOpen(true));",
);
