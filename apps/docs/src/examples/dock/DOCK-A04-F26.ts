import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A04-F26',
  'RTL-aware docking',
  'In a right-to-left manager, left and right docking and tab insertion are mirrored.',
  {
    setup: ({ s, log, button }) => {
      button('Right to left', () => {
        s.dir = 'rtl';
      });
      button('Dock Problems at the start of the editor', () =>
        log(String(s.dock('problems', 'editor', 'left'))),
      );
    },
    code: "button('Right to left', () => { s.dir = 'rtl'; });\nbutton('Dock Problems at the start of the editor', () => log(String(s.dock('problems', 'editor', 'left'))));",
  },
);
