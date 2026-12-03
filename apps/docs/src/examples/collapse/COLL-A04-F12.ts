import { collapseExample } from '../../lib/collapse-example.js';
export default collapseExample(
  'COLL-A04-F12',
  'Analytics-free hooks',
  'Toggle the disclosure to inspect the plain local interaction payload.',
  { name: 'show', label: 'Show event log', type: 'checkbox', default: true },
  {},
  (panel, value, target) => {
    const output = target.ownerDocument.createElement('output');
    output.hidden = value !== true;
    panel.addEventListener('war-collapse-interaction', (event) => {
      output.textContent = JSON.stringify(event.detail);
    });
    target.append(output);
  },
);
