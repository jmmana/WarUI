import { collapseExample } from '../../lib/collapse-example.js';

export default collapseExample(
  'COLL-A07-F01',
  'Right-to-left mirroring',
  'The layout mirrors completely and arrow keys on the trigger follow the direction.',
  {
    name: 'dir',
    label: 'Direction',
    type: 'select',
    default: 'rtl',
    options: [
      { value: 'ltr', label: 'Left to right' },
      { value: 'rtl', label: 'Right to left' },
      { value: 'auto', label: 'Auto (from the label)' },
    ],
  },
  {
    label: 'الشحن والإرجاع',
    open: '',
    'item-count': '3',
    'item-position': '1',
  },
  (panel, value, target) => {
    panel.setAttribute('dir', String(value));
    const out = target.ownerDocument.createElement('output');
    out.textContent = 'Focus the trigger and press the arrow keys.';
    target.append(out);
    panel.addEventListener('war-navigate', (event) => {
      out.textContent = `${event.detail.key} moves to the ${event.detail.move} item`;
    });
  },
);
