import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A04-F09',
  'Design tokens for layout',
  'Reads gaps, widths and breakpoints from tokens so product spacing stays consistent. Overrides are scoped.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      button('inspectTokens()', () => log(s.inspectTokens()));
      button('Change the gap token', () => {
        s.style.setProperty('--war-grid-system-gap', '2rem');
        log(s.inspectTokens()['--war-grid-system-gap']);
      });
    },
    code: "await s.updateComplete;\nbutton('inspectTokens()', () => log(s.inspectTokens()));\nbutton('Change the gap token', () => { s.style.setProperty('--war-grid-system-gap', '2rem'); log(s.inspectTokens()['--war-grid-system-gap']); });",
  },
);
