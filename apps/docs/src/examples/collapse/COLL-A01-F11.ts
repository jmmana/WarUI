import { collapseExample } from '../../lib/collapse-example.js';

export default collapseExample(
  'COLL-A01-F11',
  'Close on outside interaction',
  'With the panel open, click the button outside it to close the disclosure.',
  {
    name: 'enabled',
    label: 'Close on outside',
    type: 'checkbox',
    default: true,
  },
  { 'default-open': '' },
  (panel, value, target) => {
    panel.closeOnOutside = value === true;
    const outside = target.ownerDocument.createElement('button');
    outside.type = 'button';
    outside.textContent = 'Outside the disclosure';
    target.append(outside);
  },
);
