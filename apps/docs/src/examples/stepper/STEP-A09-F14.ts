import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A09-F14',
  'Direction-Aware Keyboard Navigation',
  'ArrowLeft goes forward in right-to-left.',
  {
    setup: ({ s, log, button }) => {
      s.dir = 'rtl';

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
      button('ArrowLeft', async () => {
        focusFirst();
        await press('ArrowLeft');
      });
    },
    code: "s.dir = 'rtl';\n\nconst press = async (key: string) => { const header = s.shadowRoot!.activeElement ?? s.shadowRoot!.querySelector('[data-header][tabindex=\"0\"]')!; header.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true })); await s.updateComplete; log(`${key}: focus ${(s.shadowRoot!.activeElement as HTMLElement | null)?.dataset.header}, active ${s.getState().id}`); };\nconst focusFirst = () => s.shadowRoot!.querySelector<HTMLElement>('[data-header][tabindex=\"0\"]')!.focus();\nbutton('ArrowLeft', async () => { focusFirst(); await press('ArrowLeft'); });",
  },
);
