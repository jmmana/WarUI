import { collapseExample } from '../../lib/collapse-example.js';
export default collapseExample(
  'COLL-A04-F01',
  'Free panel content',
  'Open a panel containing a native form and table.',
  { name: 'open', label: 'Start open', type: 'checkbox', default: true },
  {},
  (panel, value) => {
    panel.open = value === true;
  },
  '<form><label>Name <input name="name"></label></form><table><caption>Invoice summary</caption><tbody><tr><th>Amount</th><td>42</td></tr></tbody></table>',
);
