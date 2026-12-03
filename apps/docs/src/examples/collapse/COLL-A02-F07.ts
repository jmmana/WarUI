import { collapseExample } from '../../lib/collapse-example.js';
export default collapseExample(
  'COLL-A02-F07',
  'Sticky header',
  'Change sticky header and try the native trigger. Header actions remain independent.',
  { name: 'sticky', label: 'Sticky header', type: 'checkbox', default: true },
  { 'default-open': '' },
  (panel, value, target) => {
    panel.stickyHeader = value === true;
    panel.stickyOffset = 12;
    target.style.maxBlockSize = '12rem';
    target.style.overflow = 'auto';
    const tall = target.ownerDocument.createElement('p');
    tall.style.minBlockSize = '18rem';
    tall.textContent = 'Long scrollable section';
    panel.append(tall);
  },
);
