import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A08-F09',
  'Enter/Space activation and activation modes',
  'Manual activation opens on Enter; auto opens as focus moves.',
  {
    setup: ({ s, log, button }) => {
      const press = async (key: string) => {
        const header =
          s.shadowRoot!.activeElement ??
          s.shadowRoot!.querySelector('[data-header][tabindex="0"]')!;
        header.dispatchEvent(
          new KeyboardEvent('keydown', { key, bubbles: true, composed: true }),
        );
        await s.updateComplete;
        log(
          `${key}: focus ${(s.shadowRoot!.activeElement as HTMLElement | null)?.dataset.header}, active ${s.getState().id}`,
        );
      };
      const focusFirst = () =>
        s
          .shadowRoot!.querySelector<HTMLElement>(
            '[data-header][tabindex="0"]',
          )!
          .focus();
      button('Manual: ArrowRight', async () => {
        s.activation = 'manual';
        focusFirst();
        await press('ArrowRight');
      });
      button('Press Enter (click)', async () => {
        (s.shadowRoot!.activeElement as HTMLElement | null)?.click();
        await new Promise((done) => setTimeout(done, 40));
        log(s.getState().id);
      });
      button('Auto: ArrowRight', async () => {
        s.activation = 'auto';
        focusFirst();
        await press('ArrowRight');
      });
    },
    code: "const press = async (key: string) => { const header = s.shadowRoot!.activeElement ?? s.shadowRoot!.querySelector('[data-header][tabindex=\"0\"]')!; header.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true })); await s.updateComplete; log(`${key}: focus ${(s.shadowRoot!.activeElement as HTMLElement | null)?.dataset.header}, active ${s.getState().id}`); };\nconst focusFirst = () => s.shadowRoot!.querySelector<HTMLElement>('[data-header][tabindex=\"0\"]')!.focus();\nbutton('Manual: ArrowRight', async () => { s.activation = 'manual'; focusFirst(); await press('ArrowRight'); });\nbutton('Press Enter (click)', async () => { (s.shadowRoot!.activeElement as HTMLElement | null)?.click(); await new Promise((done) => setTimeout(done, 40)); log(s.getState().id); });\nbutton('Auto: ArrowRight', async () => { s.activation = 'auto'; focusFirst(); await press('ArrowRight'); });",
  },
);
