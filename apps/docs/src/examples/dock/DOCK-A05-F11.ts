import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A05-F11',
  'Re-dock by double-click',
  'Double-click the title bar of a floating panel to dock it again.',
  {
    setup: ({ s, log, button }) => {
      s.float('console', { x: 60, y: 50, width: 300, height: 170 });
      log('Double-click the floating title bar.');
      button('Dock Console back', () => s.dockFloating('console', 'panel'));
    },
    code: "s.float('console', { x: 60, y: 50, width: 300, height: 170 });\nlog('Double-click the floating title bar.');\nbutton('Dock Console back', () => s.dockFloating('console', 'panel'));",
  },
);
