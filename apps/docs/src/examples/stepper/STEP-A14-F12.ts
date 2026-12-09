import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A14-F12',
  'Keyboard Interaction Test Matrix',
  'Each key and its result, checked live.',
  {
    setup: ({ s, log, button }) => {
      const press = async (key: string) => {
        const node =
          s.shadowRoot!.activeElement ??
          s.shadowRoot!.querySelector('[data-header]')!;
        node.dispatchEvent(
          new KeyboardEvent('keydown', { key, bubbles: true, composed: true }),
        );
        return (s.shadowRoot!.activeElement as HTMLElement | null)?.dataset
          .header;
      };
      button('Run matrix', async () => {
        s.shadowRoot!.querySelector<HTMLElement>('[data-header]')!.focus();
        for (const key of ['ArrowRight', 'End', 'Home', 'ArrowLeft'])
          log(`${key} -> ${await press(key)}`);
      });
    },
    code: "const press = async (key: string) => { const node = s.shadowRoot!.activeElement ?? s.shadowRoot!.querySelector('[data-header]')!; node.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true })); return (s.shadowRoot!.activeElement as HTMLElement | null)?.dataset.header; };\nbutton('Run matrix', async () => { s.shadowRoot!.querySelector<HTMLElement>('[data-header]')!.focus(); for (const key of ['ArrowRight', 'End', 'Home', 'ArrowLeft']) log(`${key} -> ${await press(key)}`); });",
  },
);
