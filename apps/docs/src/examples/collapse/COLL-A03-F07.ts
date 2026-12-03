import { collapseGroupExample } from '../../lib/collapse-group-example.js';
export default collapseGroupExample(
  'COLL-A03-F07',
  'Ghost and borderless',
  'Toggle ghost styling while retaining actionable triggers.',
  { name: 'ghost', label: 'Ghost mode', type: 'checkbox', default: true },
  (group, value) => {
    group.ghost = value === true;
  },
);
