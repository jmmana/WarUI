import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A06-F09',
  'Custom border & corner radius tokens (`--war-resi-border-width`, `--war-resi-radius`)',
  'Allows customizing container border thickness and corner rounding via `--war-resi-border-width` and `--war-resi-radius` without distorting handle alignment.',
  {
    setup: async (demo) => {
      const { s, button } = demo;
      button('Thick border, round corners', () => {
        s.style.setProperty('--war-resi-border-width', '4px');
        s.style.setProperty('--war-resi-radius', '24px');
      });
      button('Square', () => {
        s.style.setProperty('--war-resi-border-width', '1px');
        s.style.setProperty('--war-resi-radius', '0');
      });
    },
    code: "button('Thick border, round corners', () => { s.style.setProperty('--war-resi-border-width', '4px'); s.style.setProperty('--war-resi-radius', '24px'); });\nbutton('Square', () => { s.style.setProperty('--war-resi-border-width', '1px'); s.style.setProperty('--war-resi-radius', '0'); });",
  },
);
