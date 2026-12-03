import { collapseExample } from '../../lib/collapse-example.js';

export default collapseExample(
  'COLL-A05-F12',
  'Descriptions of change over time',
  'A summary of the change appears and is spoken.',
  {
    name: 'update',
    label: 'Add content on update',
    type: 'checkbox',
    default: true,
  },
  {},
  (panel, value, target) => {
    const summary = target.ownerDocument.createElement('output');
    const button = target.ownerDocument.createElement('button');
    button.textContent = 'Update and summarise';
    target.append(button, summary);
    button.addEventListener('click', () => {
      if (value === true) panel.append(' A new paragraph arrived.');
      void panel.toggle(true).then(() => {
        summary.textContent = panel.describeChanges();
      });
    });
  },
);
