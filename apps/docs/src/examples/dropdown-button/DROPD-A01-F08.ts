import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A01-F08',
  'Custom item rendering',
  'itemTemplate draws every entry with your own markup.',
  {
    setup: ({ d, el }) => {
      d.itemTemplate = (item) => {
        const node = el('span', '', { part: 'label' });
        node.append(el('strong', item.label), el('em', ` (${item.id})`));
        return node;
      };
    },
    code: "d.itemTemplate = (item) => {\n  const node = el('span', '', { part: 'label' });\n  node.append(el('strong', item.label), el('em', ` (${item.id})`));\n  return node;\n};",
  },
);
