import { createCollapseTheme } from '@warlockcode/warui';
import { collapseExample } from '../../lib/collapse-example.js';

export default collapseExample(
  'COLL-A06-F07',
  'Brand theming kit',
  'Type a brand colour and pick a radius. A full theme is applied and the contrast results are listed.',
  {
    name: 'brand',
    label: 'Brand colour (hex)',
    type: 'text',
    default: '#1d4ed8',
  },
  { open: '' },
  (panel, value, target) => {
    const theme = createCollapseTheme({ brand: String(value), radius: 12 });
    panel.brand = String(value);
    const list = target.ownerDocument.createElement('ul');
    for (const item of theme.contrast) {
      const row = target.ownerDocument.createElement('li');
      row.textContent = `${item.state}: ${item.ratio}:1 (needs ${item.minimum}:1) ${item.passes ? 'pass' : 'fail'}`;
      list.append(row);
    }
    const tokens = target.ownerDocument.createElement('pre');
    tokens.textContent = theme.css;
    target.append(list, tokens);
  },
);
