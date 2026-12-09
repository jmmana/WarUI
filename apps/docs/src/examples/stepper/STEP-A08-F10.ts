import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A08-F10',
  'Right-to-left keyboard mirroring',
  'In right-to-left ArrowLeft moves forward.',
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
      button('RTL', () => {
        s.dir = 'rtl';
        s.requestUpdate();
      });
      button('ArrowLeft', async () => {
        focusFirst();
        await press('ArrowLeft');
      });
    },
    code: "const press = async (key: string) => { const header = s.shadowRoot!.activeElement ?? s.shadowRoot!.querySelector('[data-header][tabindex=\"0\"]')!; header.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true })); await s.updateComplete; log(`${key}: focus ${(s.shadowRoot!.activeElement as HTMLElement | null)?.dataset.header}, active ${s.getState().id}`); };\nconst focusFirst = () => s.shadowRoot!.querySelector<HTMLElement>('[data-header][tabindex=\"0\"]')!.focus();\nbutton('RTL', () => { s.dir = 'rtl'; s.requestUpdate(); });\nbutton('ArrowLeft', async () => { focusFirst(); await press('ArrowLeft'); });",
  },
);
