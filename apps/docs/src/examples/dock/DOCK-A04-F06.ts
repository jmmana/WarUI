import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A04-F06',
  'Split docking with nested orientation',
  'Docking to a side of a group inside another orientation creates a nested split.',
  {
    setup: ({ s, button }) => {
      button('Dock Outline above Files', () =>
        s.dock('outline', 'explorer', 'top'),
      );
      button('Dock Console right of Files', () =>
        s.dock('console', 'explorer', 'right'),
      );
    },
    code: "button('Dock Outline above Files', () => s.dock('outline', 'explorer', 'top'));\nbutton('Dock Console right of Files', () => s.dock('console', 'explorer', 'right'));",
  },
);
