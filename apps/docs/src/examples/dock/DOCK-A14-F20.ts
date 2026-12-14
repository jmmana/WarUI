import { warDockExample, addTabs } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A14-F20',
  'Reduced motion',
  'With prefers-reduced-motion the transitions and the smooth scrolling are off.',
  {
    setup: ({ s, log, button }) => {
      log(
        `reduced motion: ${matchMedia('(prefers-reduced-motion: reduce)').matches}`,
      );
      addTabs(s, 12);
      button('Activate last tab', () => s.activatePane('extra-12'));
    },
    code: "log(`reduced motion: ${matchMedia('(prefers-reduced-motion: reduce)').matches}`);\naddTabs(s, 12);\nbutton('Activate last tab', () => s.activatePane('extra-12'));",
  },
);
