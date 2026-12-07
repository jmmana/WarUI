import { integrationExample } from '../../lib/tooltip-integration-example.js';
import { check, demo } from '../../lib/tooltip-example.js';

export default integrationExample(
  {
    featureId: 'TOOL-A10-F01',
    title: 'Plain JavaScript usage',
    description:
      'A static page uses the custom element with attributes, properties and standard events.',
    expectedBehavior:
      'Toggle the attribute: the tooltip text changes and the log lists the standard events.',
    controls: [check('uppercase', 'Uppercase content')],
    render(target, { uppercase }) {
      const { stage, button, tip, output } = demo(target);
      const log = output('Log: waiting');
      const tooltip = tip(button('Hover or focus me'), {
        content: uppercase === true ? 'PLAIN TAG' : 'Plain tag',
        openDelay: 0,
      });
      for (const type of ['war-show', 'war-hide', 'war-content-change'])
        tooltip.addEventListener(type, () => {
          log.textContent = `Last event: ${type}`;
        });
    },
  },
  '<button type="button">Trigger</button>',
  [['content', 'Tooltip text']],
  "tip.addEventListener('war-show', (event) => console.log(event.type));",
);
