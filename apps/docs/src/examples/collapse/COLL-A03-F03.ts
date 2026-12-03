import { collapseGroupExample } from '../../lib/collapse-group-example.js';
export default collapseGroupExample(
  'COLL-A03-F03',
  'Collapsible last panel',
  'Allow or prevent closing the final selected panel.',
  { name: 'allow', label: 'Allow all closed', type: 'checkbox', default: true },
  (group, value) => {
    group.collapsible = value === true;
    group.value = ['invoice'];
  },
);
