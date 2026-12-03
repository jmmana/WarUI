import { collapseExample } from '../../lib/collapse-example.js';

export default collapseExample(
  'COLL-A01-F12',
  'Dynamic content height',
  'Add a paragraph while open without clipping or a fixed panel height.',
  {
    name: 'auto',
    label: 'Adapt during motion',
    type: 'checkbox',
    default: true,
  },
  { 'default-open': '' },
  (panel, value, target) => {
    panel.autoHeight = value === true;
    const add = target.ownerDocument.createElement('button');
    add.type = 'button';
    add.textContent = 'Add content';
    add.onclick = () => {
      const p = target.ownerDocument.createElement('p');
      p.textContent = 'Another paragraph.';
      panel.append(p);
    };
    target.append(add);
  },
);
