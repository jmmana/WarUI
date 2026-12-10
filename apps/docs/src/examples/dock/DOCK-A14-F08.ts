import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A14-F08',
  'Live announcements',
  'Activating, closing and moving panes are announced in a polite live region.',
  {
    setup: ({ s, log, button }) => {
      button('Activate index.ts', async () => {
        s.activatePane('index');
        await s.updateComplete;
        log(s.shadowRoot?.querySelector('[role=status]')?.textContent ?? '');
      });
    },
    code: "button('Activate index.ts', async () => {\n  s.activatePane('index');\n  await s.updateComplete;\n  log(s.shadowRoot?.querySelector('[role=status]')?.textContent ?? '');\n});",
  },
);
