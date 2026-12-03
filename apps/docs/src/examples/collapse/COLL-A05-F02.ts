import { WarCollapse } from '@warlockcode/warui';
import { collapseExample } from '../../lib/collapse-example.js';

export default collapseExample(
  'COLL-A05-F02',
  'Keyboard map',
  'Each key logs its action and the panel lists them.',
  {
    name: 'key-help',
    label: 'Add key help to the description',
    type: 'checkbox',
    default: true,
  },
  { open: '' },
  (panel, value, target) => {
    const map = target.ownerDocument.createElement('ul');
    for (const entry of WarCollapse.keymap)
      map.append(
        Object.assign(target.ownerDocument.createElement('li'), {
          textContent: `${entry.key}: ${entry.description}`,
        }),
      );
    const log = target.ownerDocument.createElement('output');
    target.append(map, log);
    panel.keyHelp = value === true;
    panel.addEventListener('war-key', (event) => {
      log.textContent = `${event.detail.key} -> ${event.detail.action}`;
    });
  },
);
