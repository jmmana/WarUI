import { collapseGroupExample } from '../../lib/collapse-group-example.js';
export default collapseGroupExample(
  'COLL-A03-F08',
  'Data-driven panels',
  'Edit the label of the first keyed item.',
  { name: 'label', label: 'Invoice label', type: 'text', default: 'Invoice' },
  (group, value) => {
    group.items = group.items.map((item) =>
      item.key === 'invoice' ? { ...item, label: String(value) } : item,
    );
  },
);
