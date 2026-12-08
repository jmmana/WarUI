import { warSplitButtonExample } from '../../lib/split-button-example.js';

export default warSplitButtonExample(
  'SPLIT-A01-F06',
  'Declarative item array & slotted <war-menu-item> composition',
  'Entries can be an items array or war-menu-item children.',
  {
    setup: ({ another, el }) => {
      const declared = another({ label: 'Declarative' });
      declared.items = undefined;
      declared.append(
        el('war-menu-item', 'Duplicate', { 'item-id': 'duplicate', icon: '+' }),
        el('war-menu-item', 'Archive', { 'item-id': 'archive' }),
      );
    },
    code: "const declared = another({ label: 'Declarative' });\ndeclared.items = undefined;\ndeclared.append(\n  el('war-menu-item', 'Duplicate', { 'item-id': 'duplicate', icon: '+' }),\n  el('war-menu-item', 'Archive', { 'item-id': 'archive' }),\n);",
  },
);
