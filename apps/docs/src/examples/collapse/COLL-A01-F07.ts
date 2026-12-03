import { collapseExample } from '../../lib/collapse-example.js';

export default collapseExample(
  'COLL-A01-F07',
  'Before and after events',
  'Watch the event order or cancel the request before state changes.',
  {
    name: 'prevent',
    label: 'Cancel before-toggle',
    type: 'checkbox',
    default: false,
  },
  {},
  (panel, value, target) => {
    const log = target.ownerDocument.createElement('output');
    panel.addEventListener('war-before-toggle', (event) => {
      log.textContent = 'Before toggle';
      if (value === true) event.preventDefault();
    });
    panel.addEventListener('war-toggle', () => {
      log.textContent += ' → After toggle';
    });
    target.append(log);
  },
);
