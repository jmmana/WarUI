import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A04-F03',
  'Docking zones',
  'While a tab is dragged over a group, five zones appear: centre, left, right, top and bottom.',
  {
    setup: ({ s, log, button }) => {
      for (const zone of ['left', 'right', 'top', 'bottom', 'center'] as const)
        button(`Problems ${zone} of editor`, () =>
          log(`${zone}: ${s.dock('problems', 'editor', zone)}`),
        );
    },
    code: "for (const zone of ['left', 'right', 'top', 'bottom', 'center'] as const)\n  button(`Problems ${zone} of editor`, () => log(`${zone}: ${s.dock('problems', 'editor', zone)}`));",
  },
);
