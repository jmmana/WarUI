import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A05-F05',
  'prefers-reduced-motion instant transitions & static loading indicator',
  'Reduced motion removes transitions and stops the spinner.',
  {
    setup: ({ d, log, button }) => {
      d.busy = true;
      button('motion reduce', () => {
        d.motion = 'reduce';
        d.transition = 'none';
      });
      button('Toggle loading', () => {
        d.busy = !d.busy;
      });
      log(
        `system prefers reduced motion: ${window.matchMedia?.('(prefers-reduced-motion: reduce)').matches}`,
      );
    },
    code: "d.busy = true;\nbutton('motion reduce', () => { d.motion = 'reduce'; d.transition = 'none'; });\nbutton('Toggle loading', () => { d.busy = !d.busy; });\nlog(`system prefers reduced motion: ${window.matchMedia?.('(prefers-reduced-motion: reduce)').matches}`);",
  },
);
