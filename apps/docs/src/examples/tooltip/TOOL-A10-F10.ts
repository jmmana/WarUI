import { integrationExample } from '../../lib/tooltip-integration-example.js';
import { choice, demo } from '../../lib/tooltip-example.js';
import { registerTooltipAs } from '@warlockcode/warui';

export default integrationExample(
  {
    featureId: 'TOOL-A10-F10',
    title: 'Portals and micro-frontends',
    description:
      'Two copies live side by side under different tags and options without affecting each other.',
    expectedBehavior:
      'Change the prefix: a second tag is registered and both tooltips work independently.',
    controls: [choice('prefix', 'Tag prefix', 'v2', ['v2', 'shop', 'admin'])],
    render(target, { prefix }) {
      const { stage, button, tip, output } = demo(target);
      const log = output('Log: waiting');
      const tag = `war-tooltip-${String(prefix)}`;
      registerTooltipAs(tag);
      const first = tip(button('Default tag'), {
        content: 'Default copy',
        openDelay: 0,
      });
      const second = document.createElement(tag) as typeof first;
      Object.assign(second, { content: 'Prefixed copy', openDelay: 0 });
      second.append(button('Prefixed tag'));
      stage.append(second);
      log.textContent = `Registered <${tag}> next to <war-tooltip>; independent: ${first.constructor !== second.constructor}`;
    },
  },
  '<button type="button">Trigger</button>',
  [['content', 'Tooltip text']],
  "registerTooltipAs('war-tooltip-v2'); // second copy for another micro-frontend",
);
