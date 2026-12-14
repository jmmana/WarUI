import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A04-F08',
  'Cancel a drag with Escape',
  'Pressing Escape during a drag leaves the layout unchanged and fires no event.',
  {
    setup: ({ s, log, button }) => {
      log('Start dragging a tab and press Escape.');
      s.addEventListener('war-pane-dock', () => log('docked'));
    },
    code: "log('Start dragging a tab and press Escape.');\ns.addEventListener('war-pane-dock', () => log('docked'));",
  },
);
