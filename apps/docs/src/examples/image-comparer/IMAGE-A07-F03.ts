import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A07-F03',
  'Focus management',
  'Focus stays on the divider while it moves.',
  {
    setup: async ({ s, log, button }) => {
      const press = (key: string) => {
        s.shadowRoot!.querySelector('[role=slider]')!.dispatchEvent(
          new KeyboardEvent('keydown', { key, bubbles: true }),
        );
      };
      button('Focus and move', async () => {
        s.shadowRoot!.querySelector<HTMLElement>('[role=slider]')!.focus();
        press('ArrowRight');
        await s.updateComplete;
        log(`focused: ${s.shadowRoot!.activeElement?.getAttribute('part')}`);
      });
    },
    code: "const press = (key: string) => { s.shadowRoot!.querySelector('[role=slider]')!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true })); };\nbutton('Focus and move', async () => { s.shadowRoot!.querySelector<HTMLElement>('[role=slider]')!.focus(); press('ArrowRight'); await s.updateComplete; log(`focused: ${s.shadowRoot!.activeElement?.getAttribute('part')}`); });",
  },
);
