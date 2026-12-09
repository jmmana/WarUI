import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A08-F06',
  'Roving tabindex',
  'Only one header is in the tab order.',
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
      const read = () =>
        log(
          [...s.shadowRoot!.querySelectorAll<HTMLElement>('[data-header]')]
            .map((n) => n.tabIndex)
            .join(' '),
        );
      button('Read', read);
      button('Focus and ArrowRight', async () => {
        focusFirst();
        await press('ArrowRight');
        read();
      });
    },
    code: "const press = async (key: string) => { const header = s.shadowRoot!.activeElement ?? s.shadowRoot!.querySelector('[data-header][tabindex=\"0\"]')!; header.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true })); await s.updateComplete; log(`${key}: focus ${(s.shadowRoot!.activeElement as HTMLElement | null)?.dataset.header}, active ${s.getState().id}`); };\nconst focusFirst = () => s.shadowRoot!.querySelector<HTMLElement>('[data-header][tabindex=\"0\"]')!.focus();\nconst read = () => log([...s.shadowRoot!.querySelectorAll<HTMLElement>('[data-header]')].map((n) => n.tabIndex).join(' '));\nbutton('Read', read);\nbutton('Focus and ArrowRight', async () => { focusFirst(); await press('ArrowRight'); read(); });",
  },
);
