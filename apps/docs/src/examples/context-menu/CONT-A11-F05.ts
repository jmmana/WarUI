import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A11-F05',
  'Deterministic testing hooks',
  'State and event log for tests.',
  {
    attributes: [['test-id', 'row-menu']],
    setup: ({ menu, log, button }) => {
      button('Snapshot', () =>
        log(
          `${JSON.stringify(menu.getState())}\n${menu.eventLog.map((e) => e.type).join(', ')}`,
        ),
      );
    },
    code: "button('Snapshot', () => log(`${JSON.stringify(menu.getState())}\\n${menu.eventLog.map((e) => e.type).join(', ')}`));",
  },
);
