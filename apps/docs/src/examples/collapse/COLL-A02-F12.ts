import { collapseExample } from '../../lib/collapse-example.js';
export default collapseExample(
  'COLL-A02-F12',
  'Tooltip and hint',
  'Change tooltip hint and try the native trigger. Header actions remain independent.',
  {
    name: 'hint',
    label: 'Tooltip hint',
    type: 'text',
    default: 'Use the disclosure to show more.',
  },
  {},
  (panel, value) => {
    panel.headerTooltip = true;
    panel.hint = String(value);
    panel.tooltipDelay = 100;
  },
);
