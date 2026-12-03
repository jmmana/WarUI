import { collapseExample } from '../../lib/collapse-example.js';
export default collapseExample(
  'COLL-A02-F04',
  'Independent header actions',
  'Change show an action and try the native trigger. Header actions remain independent.',
  { name: 'use', label: 'Show an action', type: 'checkbox', default: true },
  {},
  (panel, value, target) => {
    const button = target.ownerDocument.createElement('button');
    button.type = 'button';
    button.slot = 'actions';
    button.textContent = 'Mark as read';
    button.onclick = () => {
      button.textContent = 'Read';
    };
    if (value === true) panel.append(button);
  },
);
