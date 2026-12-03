import { collapseGroupExample } from '../../lib/collapse-group-example.js';
export default collapseGroupExample(
  'COLL-A03-F12',
  'Step-by-step accordion',
  'Use Next step to reveal later sections or reset the sequence.',
  { name: 'steps', label: 'Enable steps', type: 'checkbox', default: true },
  (group, value) => {
    group.steps = value === true;
  },
);
