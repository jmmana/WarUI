import { collapseExample } from '../../lib/collapse-example.js';
export default collapseExample(
  'COLL-A04-F09',
  'Print expanded content',
  'Switch on print expansion and inspect browser print preview.',
  { name: 'print', label: 'Expand on print', type: 'checkbox', default: true },
  {},
  (panel, value) => {
    panel.printExpand = value === true;
  },
);
