import { warMegaMenuExample, sample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A11-F08',
  'Empty, loading and invalid data states',
  'Shows designed states for no data, loading, partial data and invalid values such as negative or missing numbers, with custom content, and never throws on bad input. Each state says what to do next.',
  {
    setup: async (demo) => {
      const { s, button } = demo;
      button('Loading', () => {
        s.loading = true;
        s.error = '';
      });
      button('Done', () => {
        s.loading = false;
      });
      button('Empty', () => {
        s.items = [];
        s.emptyContent = 'No content yet';
      });
      button('Restore', () => {
        s.items = sample();
      });
    },
    code: "button('Loading', () => { s.loading = true; s.error = ''; });\nbutton('Done', () => { s.loading = false; });\nbutton('Empty', () => { s.items = []; s.emptyContent = 'No content yet'; });\nbutton('Restore', () => { s.items = sample(); });",
  },
);
