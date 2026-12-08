import { warSplitButtonExample } from '../../lib/split-button-example.js';

export default warSplitButtonExample(
  'SPLIT-A02-F09',
  'Custom menu header & footer slots (slot="menu-header", slot="menu-footer")',
  'Custom content sits above and below the entries.',
  {
    setup: ({ split, el }) => {
      split.append(
        el('div', 'Draft: Quarterly report', {
          slot: 'menu-header',
          style: 'padding:.5rem',
        }),
        el('div', 'Last saved 2 minutes ago', {
          slot: 'menu-footer',
          style: 'padding:.5rem',
        }),
      );
    },
    code: "split.append(\n  el('div', 'Draft: Quarterly report', { slot: 'menu-header', style: 'padding:.5rem' }),\n  el('div', 'Last saved 2 minutes ago', { slot: 'menu-footer', style: 'padding:.5rem' }),\n);",
  },
);
