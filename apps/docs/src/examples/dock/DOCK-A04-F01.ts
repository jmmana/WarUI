import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A04-F01',
  'Drag a tab into another group',
  'Drag a tab onto another group, or call dock(); the pane moves once and becomes active.',
  {
    setup: ({ s, log, button }) => {
      button('Move Console to the editor', () =>
        log(`moved: ${s.dock('console', 'editor', 'center')}`),
      );
      log('Drag a tab onto the centre of another group.');
    },
    code: "button('Move Console to the editor', () => log(`moved: ${s.dock('console', 'editor', 'center')}`));\nlog('Drag a tab onto the centre of another group.');",
  },
);
