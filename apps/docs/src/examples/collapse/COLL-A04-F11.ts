import { collapseExample } from '../../lib/collapse-example.js';
export default collapseExample(
  'COLL-A04-F11',
  'Change events',
  'Toggle the disclosure and inspect the committed state and panel ID.',
  {
    name: 'id',
    label: 'Panel identifier',
    type: 'text',
    default: 'invoice-details',
  },
  {},
  (panel, value, target) => {
    panel.id = String(value);
    const output = target.ownerDocument.createElement('output');
    panel.addEventListener('war-collapse-change', (event) => {
      output.textContent = JSON.stringify(event.detail);
    });
    target.append(output);
  },
);
