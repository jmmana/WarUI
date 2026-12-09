import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A16-F21',
  'Visible focus indicator',
  'Tabs, tools and dividers show a focus outline in the accent colour.',
  {
    setup: ({ s, button }) => {
      button('Focus the active tab', () =>
        s.shadowRoot
          ?.querySelector<HTMLElement>('[role=tab][tabindex="0"]')
          ?.focus(),
      );
    },
    code: "button('Focus the active tab', () => s.shadowRoot?.querySelector<HTMLElement>('[role=tab][tabindex=\"0\"]')?.focus());",
  },
);
