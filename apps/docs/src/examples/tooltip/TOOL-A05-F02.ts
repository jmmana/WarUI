import {
  integrationDemo,
  integrationExample,
} from '../../lib/tooltip-integration-example.js';
import { numeric } from '../../lib/tooltip-example.js';

export default integrationExample(
  {
    featureId: 'TOOL-A05-F02',
    title: 'One bubble for many triggers',
    description: 'Attach one tooltip to a region of individual actions.',
    expectedBehavior:
      'Hover or tab to actions to see different hints in one bubble. Newly added actions work immediately.',
    controls: [numeric('count', 'Initial actions', 5, 2, 12)],
    render(target, { count }) {
      const { doc, stage, button, tip } = integrationDemo(target);
      const region = doc.createElement('div');
      region.style.cssText = 'display:flex;flex-wrap:wrap;gap:.5rem';
      stage.append(region);
      let next = 1;
      const add = () => {
        const action = button('Action ' + next);
        action.dataset.tooltip = 'Details for action ' + next++;
        region.append(action);
      };
      for (let i = 0; i < Number(count); i++) add();
      tip(null, { delegate: region, selector: 'button', openDelay: 100 });
      button('Add action', add);
    },
  },
  '',
  [
    ['delegate', '#actions'],
    ['selector', 'button'],
  ],
  '',
  '<div id="actions"><button data-tooltip="Archive the report">Archive</button><button data-tooltip="Export a copy">Export</button></div>\n{tooltip}',
);
