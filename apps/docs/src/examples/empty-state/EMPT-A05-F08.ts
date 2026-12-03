import { emptyStateExample } from '../../lib/empty-state-example.js';
import { choice } from '../../lib/element-example.js';

export default emptyStateExample(
  'EMPT-A05-F08',
  'Tooltips and hover content',
  'Hover or focus More information to read the details. Escape dismisses them. Activate the trigger to toggle the tooltip manually.',
  choice('trigger', 'Opening trigger', 'focus and hover', [
    'focus and hover',
    'hover or activation',
  ]),
  {
    type: 'first-use',
    tooltip: 'Projects store items and organize collaborators.',
  },
  '',
  (element, value) => {
    element.showOnFocus = value === 'focus and hover';
  },
);
