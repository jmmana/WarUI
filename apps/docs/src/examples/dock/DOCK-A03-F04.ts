import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A03-F04',
  'Close buttons',
  'Each closable tab has a close button; a pane with closable false keeps its tab.',
  {
    setup: ({ s, log, button }) => {
      button('Toggle close buttons', () => {
        s.closeButtons = !s.closeButtons;
        log(`closeButtons: ${s.closeButtons}`);
      });
      button('Close data.json', () => log(`closed: ${s.closePane('data')}`));
    },
    code: "button('Toggle close buttons', () => {\n  s.closeButtons = !s.closeButtons;\n  log(`closeButtons: ${s.closeButtons}`);\n});\nbutton('Close data.json', () => log(`closed: ${s.closePane('data')}`));",
  },
);
