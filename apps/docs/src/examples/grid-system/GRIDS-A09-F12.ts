import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A09-F12',
  'Visual regression and diagnostics',
  'Ships a gallery of reference states for screenshot and accessibility checks and an optional local diagnostics panel with timings and warnings that never sends anything anywhere and is off in productio',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Diagnostics', () => log(s.getDiagnostics()));
      button('Description', () => log(s.describe().slice(0, 160)));
    },
    code: "button('Diagnostics', () => log(s.getDiagnostics()));\nbutton('Description', () => log(s.describe().slice(0, 160)));",
  },
);
