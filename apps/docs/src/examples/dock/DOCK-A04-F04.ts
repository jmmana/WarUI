import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A04-F04',
  'Drop preview',
  'The zone under the pointer is highlighted before the drop; Escape cancels.',
  {
    setup: ({ s, log, button }) => {
      log('Drag a tab over a group to see the highlighted zone.');
      button('Dock Search below the editor', () =>
        s.dock('search', 'editor', 'bottom'),
      );
    },
    code: "log('Drag a tab over a group to see the highlighted zone.');\nbutton('Dock Search below the editor', () => s.dock('search', 'editor', 'bottom'));",
  },
);
