import { emptyStateExample } from '../../lib/empty-state-example.js';

export default emptyStateExample(
  'EMPT-A04-F08',
  'Composition slots',
  'Toggle the custom heading and supporting content.',
  { name: 'custom', label: 'Custom content', type: 'checkbox', default: true },
  { type: 'first-use' },
  '<h2 slot="title">Custom heading</h2><p slot="body">Custom supporting content</p>',
  (el, value) => {
    if (value !== true) el.replaceChildren();
  },
);
