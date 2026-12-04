import { emptyStateExample } from '../../lib/empty-state-example.js';

export default emptyStateExample(
  'EMPT-A06-F10',
  'Custom content slots',
  'Toggle custom supporting copy and an optional tooltip slot.',
  { name: 'custom', label: 'Custom slots', type: 'checkbox', default: true },
  { type: 'first-use' },
  '<p slot="empty">Custom supporting copy.</p><span slot="tooltip" title="More information">Information</span>',
  (element, value) => {
    if (value !== true) element.replaceChildren();
  },
);
