import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A06-F03',
  'Autofill and browser hints',
  'Each part gets its own autofill and keyboard hints.',
  {
    attributes: [['label', 'Contact']],
    setup: ({ g, log, button }) => {
      g.inputs = [
        {
          name: 'email',
          autocomplete: 'email',
          inputmode: 'email',
          placeholder: 'Email',
        },
        {
          name: 'phone',
          autocomplete: 'tel',
          inputmode: 'tel',
          placeholder: 'Phone',
        },
      ];
      button('Inspect hints', () =>
        log(
          [...g.shadowRoot!.querySelectorAll('input')].map(
            (i) => `${i.autocomplete} / ${i.inputMode}`,
          ),
        ),
      );
    },
    code: "g.inputs = [{ name: 'email', autocomplete: 'email', inputmode: 'email', placeholder: 'Email' }, { name: 'phone', autocomplete: 'tel', inputmode: 'tel', placeholder: 'Phone' }];\nbutton('Inspect hints', () => log([...g.shadowRoot!.querySelectorAll('input')].map((i) => `${i.autocomplete} / ${i.inputMode}`)));",
  },
);
