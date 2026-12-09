import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
  'MENU-A10-F05',
  'Static fallback',
  'staticFallback returns a nested list for pages without scripts.',
  {
    setup: ({ bar, stage, log, button }) => {
      log(bar.staticFallback());
      void stage;
    },
    code: 'log(bar.staticFallback());',
  },
);
