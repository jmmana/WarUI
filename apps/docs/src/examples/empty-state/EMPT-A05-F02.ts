import { emptyStateExample } from '../../lib/empty-state-example.js';
import { check } from '../../lib/element-example.js';

export default emptyStateExample(
  'EMPT-A05-F02',
  'Keyboard map',
  'Tab to the empty state controls and use the native keys. The log shows the last mapped key and the expected action.',
  check('show-map', 'Show keyboard help', true),
  {
    type: 'error',
    details: 'The request timed out.',
    tooltip: 'Retry the request to reconnect.',
  },
  '',
  (element, value, result) => {
    const panel = result.ownerDocument.createElement('ul');
    if (value)
      for (const [key, action] of Object.entries(element.keymap)) {
        const entry = result.ownerDocument.createElement('li');
        entry.textContent = `${key}: ${action}`;
        panel.append(entry);
      }
    void element.updateComplete.then(() => result.after(panel));
    element.addEventListener('keydown', (event) => {
      if (Object.hasOwn(element.keymap, event.key))
        result.textContent = `${event.key}: ${element.keymap[event.key as keyof typeof element.keymap]}`;
    });
  },
);
