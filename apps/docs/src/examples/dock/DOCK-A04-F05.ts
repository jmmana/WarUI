import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A04-F05',
  'Tab strip insertion marker',
  'Over a tab, a marker on its edge shows where the dragged tab will be inserted.',
  {
    setup: ({ s, log, button }) => {
      log('Drag a tab over the tabs of the editor.');
      button('Insert Console at position 1', () =>
        s.dock('console', 'editor', 'center', 1),
      );
    },
    code: "log('Drag a tab over the tabs of the editor.');\nbutton('Insert Console at position 1', () => s.dock('console', 'editor', 'center', 1));",
  },
);
