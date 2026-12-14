import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A14-F04',
  'Keyboard splitter resizing',
  'Arrow keys move a focused divider by 1% (Shift 10%); Home and End use the minimum and maximum.',
  {
    setup: ({ s, log, button }) => {
      button('Focus first divider', () =>
        s.shadowRoot?.querySelector<HTMLElement>('[role=separator]')?.focus(),
      );
      s.addEventListener('war-layout-change', () => log('layout changed'));
    },
    code: "button('Focus first divider', () => s.shadowRoot?.querySelector<HTMLElement>('[role=separator]')?.focus());\ns.addEventListener('war-layout-change', () => log('layout changed'));",
  },
);
