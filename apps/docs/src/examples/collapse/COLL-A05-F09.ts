import { collapseExample } from '../../lib/collapse-example.js';

export default collapseExample(
  'COLL-A05-F09',
  'High contrast and forced colours',
  'All states remain visible.',
  { name: 'disabled', label: 'Disabled', type: 'checkbox', default: false },
  { open: '', tooltip: 'Borders, focus and the marker use system colours.' },
  (panel, value, target) => {
    panel.disabled = value === true;
    target.style.forcedColorAdjust = 'auto';
  },
);
