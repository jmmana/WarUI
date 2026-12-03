import { collapseExample } from '../../lib/collapse-example.js';
export default collapseExample(
  'COLL-A02-F05',
  'Disabled panel',
  'Change disabled and try the native trigger. Header actions remain independent.',
  { name: 'disabled', label: 'Disabled', type: 'checkbox', default: true },
  { 'default-open': '' },
  (panel, value) => {
    panel.disabled = value === true;
    panel.disabledReason = 'Only administrators can change this section.';
  },
);
