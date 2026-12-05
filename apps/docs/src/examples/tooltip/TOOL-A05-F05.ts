import {
  integrationDemo,
  integrationExample,
} from '../../lib/tooltip-integration-example.js';
import { numeric } from '../../lib/tooltip-example.js';

export default integrationExample(
  {
    featureId: 'TOOL-A05-F05',
    title: 'Tables and virtual grids',
    description: 'Use a shared tip for clipped cells and column help.',
    expectedBehavior:
      'Tab to the column help or the visible rows. Recycle the rows and see their current descriptions without recreating the tooltip.',
    controls: [numeric('width', 'Cell width', 110, 70, 240)],
    render(target, { width }) {
      const { doc, stage, button, tip } = integrationDemo(target);
      const table = doc.createElement('table');
      table.setAttribute('aria-label', 'Orders');
      const column = table.createTHead().insertRow().insertCell();
      const heading = button('Customer');
      heading.dataset.tooltip = 'The organization on the order';
      column.append(heading);
      const body = table.createTBody();
      stage.append(table);
      const rows = [0, 1, 2].map(() => {
        const action = button('');
        action.dataset.tooltipOverflow = '';
        action.style.cssText = `display:block;width:${Number(width)}px;text-overflow:ellipsis;overflow:hidden;white-space:nowrap`;
        body.insertRow().insertCell().append(action);
        return action;
      });
      let start = 1;
      const fill = () =>
        rows.forEach((action, index) => {
          action.textContent =
            'Customer ' + (start + index) + ' International Holdings';
        });
      fill();
      tip(null, { delegate: table, pattern: 'table', openDelay: 0 });
      button('Recycle visible rows', () => {
        start += rows.length;
        fill();
      });
    },
  },
  '',
  [
    ['pattern', 'table'],
    ['delegate', '#orders'],
  ],
  '',
  '<table id="orders"><tr><td><button data-tooltip-overflow style="width:8rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">Long customer organization</button></td></tr></table>\n{tooltip}',
);
