import { collapseExample } from '../../lib/collapse-example.js';

export default collapseExample(
  'COLL-A01-F10',
  'Open on focus or hash',
  'Tab to the trigger or navigate to the linked panel to reveal it.',
  {
    name: 'automatic',
    label: 'Enable focus or hash open',
    type: 'checkbox',
    default: true,
  },
  {},
  (panel, value, target) => {
    panel.id = 'collapse-hash-example';
    panel.openOnFocus = value === true;
    panel.openOnHash = value === true;
    const link = target.ownerDocument.createElement('a');
    link.href = '#collapse-hash-example';
    link.textContent = 'Go to details';
    target.prepend(link);
  },
);
