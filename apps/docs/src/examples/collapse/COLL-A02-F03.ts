import { collapseExample } from '../../lib/collapse-example.js';
export default collapseExample(
  'COLL-A02-F03',
  'Custom header markup',
  'Change show header badge and try the native trigger. Header actions remain independent.',
  { name: 'show', label: 'Show header badge', type: 'checkbox', default: true },
  {},
  (panel, value, target) => {
    const badge = target.ownerDocument.createElement('span');
    badge.slot = 'header';
    badge.textContent = 'New';
    if (value === true) panel.append(badge);
  },
);
