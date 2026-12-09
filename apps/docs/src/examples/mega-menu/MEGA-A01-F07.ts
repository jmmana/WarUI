import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A01-F07',
  'Tabs and side categories inside a panel',
  'Shows a vertical list of categories at the side of the panel, where choosing one changes the content on the right, like the department menus of large stores. Hover and focus both select.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      s.open('solutions');
      for (const t of ['industry', 'team'])
        button(`Tab ${t}`, async () => {
          s.open('solutions');
          await s.updateComplete;
          (
            s.shadowRoot!.querySelectorAll('.tab')[
              t === 'industry' ? 0 : 1
            ] as HTMLElement
          ).click();
          await s.updateComplete;
          log(
            `${s.getState().tab}: ` +
              [...s.shadowRoot!.querySelectorAll('[role=tabpanel] .link')]
                .map((l) => l.textContent)
                .join(', '),
          );
        });
    },
    code: "s.open('solutions');\nfor (const t of ['industry', 'team']) button(`Tab ${t}`, async () => { s.open('solutions'); await s.updateComplete; (s.shadowRoot!.querySelectorAll('.tab')[t === 'industry' ? 0 : 1] as HTMLElement).click(); await s.updateComplete; log(`${s.getState().tab}: ` + [...s.shadowRoot!.querySelectorAll('[role=tabpanel] .link')].map((l) => l.textContent).join(', ')); });",
  },
);
