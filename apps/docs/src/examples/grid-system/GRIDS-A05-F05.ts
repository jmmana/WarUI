import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A05-F05',
  'Data as text alternative',
  'Provides the full the rows, columns and breakpoints as readable text, such as a structured list or a summary sentence, so the information is available without seeing the graphic or visual layout.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Show text version', async () => {
        s.textAlternative = 'visible';
        await s.updateComplete;
        log('shown below');
      });
      button('describe()', () => log(s.describe()));
      button('asText()', () => log(s.asText().slice(0, 4)));
    },
    code: "button('Show text version', async () => { s.textAlternative = 'visible'; await s.updateComplete; log('shown below'); });\nbutton('describe()', () => log(s.describe()));\nbutton('asText()', () => log(s.asText().slice(0, 4)));",
  },
);
