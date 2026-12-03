import { collapseGroupExample } from '../../lib/collapse-group-example.js';
export default collapseGroupExample(
  'COLL-A03-F10',
  'Add and remove panels',
  'Add an item and remove one with its named action.',
  { name: 'remove', label: 'Enable removal', type: 'checkbox', default: true },
  (group, value, target) => {
    group.removable = value === true;
    const add = target.ownerDocument.createElement('button');
    add.type = 'button';
    add.textContent = 'Add panel';
    let id = 0;
    add.onclick = () => {
      id++;
      group.items = [
        ...group.items,
        { key: 'extra-' + id, label: 'Extra ' + id, content: 'New details' },
      ];
    };
    target.append(add);
  },
);
