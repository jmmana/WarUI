import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A03-F01',
  'Basic tab group',
  'Several panes share one group; clicking a tab activates its pane and raises war-pane-activate.',
  {
    setup: ({ s, log, button }) => {
      log(
        `active: ${s.getLayout()?.root.children?.[1]?.children?.[0]?.activePaneId}`,
      );
      button('Activate index.ts', () => s.activatePane('index'));
      button('Activate unknown id', () =>
        log(`unknown id -> ${s.activatePane('nope')}`),
      );
    },
    code: "log(`active: ${s.getLayout()?.root.children?.[1]?.children?.[0]?.activePaneId}`);\nbutton('Activate index.ts', () => s.activatePane('index'));\nbutton('Activate unknown id', () => log(`unknown id -> ${s.activatePane('nope')}`));",
  },
);
