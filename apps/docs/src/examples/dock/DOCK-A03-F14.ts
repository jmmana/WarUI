import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A03-F14',
  'Keyboard tab reordering',
  'Alt plus an arrow key moves the focused tab; focus stays on it.',
  {
    setup: ({ s, log, button }) => {
      log('Focus a tab, then press Alt+Arrow.');
      button('Move README.md right', () => s.movePane('readme', 1));
    },
    code: "log('Focus a tab, then press Alt+Arrow.');\nbutton('Move README.md right', () => s.movePane('readme', 1));",
  },
);
