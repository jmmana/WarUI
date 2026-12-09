import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A08-F03',
  'Text alternatives for step states',
  'Each header includes its state as hidden text.',
  {
    setup: ({ s, log, button }) => {
      const head = (id: string) =>
        s.shadowRoot!.querySelector<HTMLElement>(`[data-header="${id}"]`)!;
      button('Next', () => s.next());
      button('Read', () =>
        log(
          ['cart', 'address']
            .map(
              (id) =>
                `${id}: ${head(id).querySelector('.sr-only')!.textContent}`,
            )
            .join(', '),
        ),
      );
    },
    code: "const head = (id: string) => s.shadowRoot!.querySelector<HTMLElement>(`[data-header=\"${id}\"]`)!;\nbutton('Next', () => s.next());\nbutton('Read', () => log(['cart', 'address'].map((id) => `${id}: ${head(id).querySelector('.sr-only')!.textContent}`).join(', ')));",
  },
);
