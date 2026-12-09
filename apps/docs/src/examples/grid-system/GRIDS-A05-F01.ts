import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A05-F01',
  'Role and accessible name',
  'Gives the WarGridSystem a meaningful role and an accessible name from its label or title, and describes its purpose and current the rows, columns and breakpoints in a linked description.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      const root = () => s.shadowRoot!.querySelector<HTMLElement>('.grid')!;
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
    code: "const root = () => s.shadowRoot!.querySelector<HTMLElement>('.grid')!;\nbutton('Read role and name', () => log(`${root().getAttribute('role')} \"${root().getAttribute('aria-label')}\"`));\nbutton('Set label', async () => { s.label = 'Custom name'; await s.updateComplete; log(`now \"${root().getAttribute('aria-label')}\"`); });",
  },
);
