import { collapseExample } from '../../lib/collapse-example.js';

export default collapseExample(
  'COLL-A05-F07',
  'Pointer-free alternatives',
  'All actions remain possible without a pointer.',
  {
    name: 'pointer-disabled',
    label: 'Pointer disabled',
    type: 'checkbox',
    default: true,
  },
  { trigger: 'hover', 'close-on-outside': '' },
  (panel, value, target) => {
    if (value === true) target.style.pointerEvents = 'none';
    const list = target.ownerDocument.createElement('ul');
    for (const entry of panel.keyboardAlternatives)
      list.append(
        Object.assign(target.ownerDocument.createElement('li'), {
          textContent: `${entry.pointer}: ${entry.key} (${entry.description})`,
        }),
      );
    target.append(list);
  },
);
