import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A10-F07',
  'Part-Based Styling Hooks',
  'Style any exposed part.',
  {
    setup: ({ s, stage, log, button, el }) => {
      stage.append(
        el(
          'style',
          `.p-${stage.className}::part(header) { background: papayawhip; color: black; } .p-${stage.className}::part(panel) { border-style: dashed; }`,
        ),
      );
      button('Apply', () => s.classList.add(`p-${stage.className}`));
      button('Parts', () =>
        log(
          [
            ...new Set(
              [...s.shadowRoot!.querySelectorAll('[part]')].map((n) =>
                n.getAttribute('part'),
              ),
            ),
          ].join(', '),
        ),
      );
    },
    code: "stage.append(el('style', `.p-${stage.className}::part(header) { background: papayawhip; color: black; } .p-${stage.className}::part(panel) { border-style: dashed; }`));\nbutton('Apply', () => s.classList.add(`p-${stage.className}`));\nbutton('Parts', () => log([...new Set([...s.shadowRoot!.querySelectorAll('[part]')].map((n) => n.getAttribute('part')))].join(', ')));",
  },
);
