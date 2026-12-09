import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A07-F01',
  'Role and accessible name',
  'Gives the WarMegaMenu a meaningful role and an accessible name from its label or title, and describes its purpose and current the menu items and panels in a linked description.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      const root = () => s.shadowRoot!.querySelector<HTMLElement>('nav')!;
      button('Read role and name', () =>
        log(
          `${root().getAttribute('role')} "${root().getAttribute('aria-label')}"`,
        ),
      );
      button('Set label', async () => {
        s.label = 'Custom name';
        await s.updateComplete;
        log(`now "${root().getAttribute('aria-label')}"`);
      });
    },
    code: "const root = () => s.shadowRoot!.querySelector<HTMLElement>('nav')!;\nbutton('Read role and name', () => log(`${root().getAttribute('role')} \"${root().getAttribute('aria-label')}\"`));\nbutton('Set label', async () => { s.label = 'Custom name'; await s.updateComplete; log(`now \"${root().getAttribute('aria-label')}\"`); });",
  },
);
