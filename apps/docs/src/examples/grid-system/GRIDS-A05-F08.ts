import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A05-F08',
  'Tooltips and hover content',
  'Makes tooltips and hover details available on focus and by key, dismissible and persistent while hovered, and readable by assistive technology. Content never appears only on hover.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      s.tooltips = true;
      (s.children[0] as HTMLElement).dataset.tooltip =
        'Shown on hover and on focus';
      (s.children[0] as HTMLElement).tabIndex = 0;
      button('Focus the first cell', () => {
        (s.children[0] as HTMLElement).focus();
        log('tooltip is shown while focused');
      });
    },
    code: "s.tooltips = true;\n(s.children[0] as HTMLElement).dataset.tooltip = 'Shown on hover and on focus';\n(s.children[0] as HTMLElement).tabIndex = 0;\nbutton('Focus the first cell', () => { (s.children[0] as HTMLElement).focus(); log('tooltip is shown while focused'); });",
  },
);
