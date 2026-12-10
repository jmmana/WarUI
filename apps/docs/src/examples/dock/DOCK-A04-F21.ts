import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A04-F21',
  'Programmatic docking API',
  'dock(paneId, groupId, zone) does what a drop does and returns whether the layout changed.',
  {
    setup: ({ s, log, button }) => {
      button('Dock Files centre of editor', () =>
        log(String(s.dock('files', 'editor', 'center'))),
      );
      button('Dock unknown pane', () =>
        log(String(s.dock('nope', 'editor', 'center'))),
      );
    },
    code: "button('Dock Files centre of editor', () => log(String(s.dock('files', 'editor', 'center'))));\nbutton('Dock unknown pane', () => log(String(s.dock('nope', 'editor', 'center'))));",
  },
);
