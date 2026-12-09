import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A14-F18',
  'Forced colors support',
  'In forced-colors mode the active tab and the drop zone use system colours and outlines.',
  {
    setup: ({ s, log, button }) => {
      log(`forced colors: ${matchMedia('(forced-colors: active)').matches}`);
      button('Force on', () => {
        s.forcedColors = 'active';
      });
    },
    code: "log(`forced colors: ${matchMedia('(forced-colors: active)').matches}`);\nbutton('Force on', () => { s.forcedColors = 'active'; });",
  },
);
