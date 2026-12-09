import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A07-F13',
  'Styling hooks: data attributes and CSS parts',
  'Parts and data-status let page CSS style any piece.',
  {
    setup: ({ s, stage, log, button, el }) => {
      stage.append(
        el(
          'style',
          `.k-${stage.className}::part(item)[data-status] { outline: 1px dotted; } .k-${stage.className}::part(indicator) { border-radius: 4px; }`,
        ),
      );
      button('Apply', () => s.classList.add(`k-${stage.className}`));
      button('Hooks', () =>
        log(
          [...s.shadowRoot!.querySelectorAll('li')]
            .map((li) => li.dataset.status)
            .join(', '),
        ),
      );
    },
    code: "stage.append(el('style', `.k-${stage.className}::part(item)[data-status] { outline: 1px dotted; } .k-${stage.className}::part(indicator) { border-radius: 4px; }`));\nbutton('Apply', () => s.classList.add(`k-${stage.className}`));\nbutton('Hooks', () => log([...s.shadowRoot!.querySelectorAll('li')].map((li) => li.dataset.status).join(', ')));",
  },
);
