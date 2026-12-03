import { collapseExample } from '../../lib/collapse-example.js';

export default collapseExample(
  'COLL-A05-F06',
  'Item-level semantics',
  'The inspector shows name, value and position.',
  {
    name: 'item-position',
    label: 'Item',
    type: 'number',
    default: 2,
    min: 1,
    max: 3,
  },
  { 'item-count': '3' },
  (panel, value, target) => {
    const inspector = target.ownerDocument.createElement('output');
    target.append(inspector);
    panel.itemPosition = Number(value);
    const show = () => {
      inspector.textContent = JSON.stringify(panel.getItemState());
    };
    panel.addEventListener('war-toggle', show);
    void panel.updateComplete.then(show);
  },
);
