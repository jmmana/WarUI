import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A08-F07',
  'Orientation-aware arrow key navigation',
  'Vertical steppers use Up and Down.',
  {
    attributes: [['orientation', 'vertical']],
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
      button('Focus the headers', () => {
        focusFirst();
        log('focused');
      });
      for (const key of ['ArrowDown', 'ArrowUp']) button(key, () => press(key));
    },
    code: "const press = async (key: string) => { const header = s.shadowRoot!.activeElement ?? s.shadowRoot!.querySelector('[data-header][tabindex=\"0\"]')!; header.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true })); await s.updateComplete; log(`${key}: focus ${(s.shadowRoot!.activeElement as HTMLElement | null)?.dataset.header}, active ${s.getState().id}`); };\nconst focusFirst = () => s.shadowRoot!.querySelector<HTMLElement>('[data-header][tabindex=\"0\"]')!.focus();\nbutton('Focus the headers', () => { focusFirst(); log('focused'); });\nfor (const key of [\"ArrowDown\",\"ArrowUp\"]) button(key, () => press(key));",
  },
);
