import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A09-F02',
  'Translatable strings',
  'Built-in strings translate or can be replaced.',
  {
    attributes: [
      ['label', 'Search'],
      ['clearable', true],
      ['copyable', true],
      ['action-label', 'OK'],
      ['required', true],
    ],
    setup: ({ g, log, button }) => {
      g.value = 'x';
      button(
        'Español',
        () =>
          (g.messages = {
            inputGroupClear: 'Borrar',
            inputGroupCopy: 'Copiar',
            inputGroupRequired: 'Obligatorio',
          }),
      );
      button('Read names', () =>
        log(
          [...g.shadowRoot!.querySelectorAll('button')].map((b) =>
            b.getAttribute('aria-label'),
          ),
        ),
      );
    },
    code: "g.value = 'x';\nbutton('Espa\u00f1ol', () => (g.messages = { inputGroupClear: 'Borrar', inputGroupCopy: 'Copiar', inputGroupRequired: 'Obligatorio' }));\nbutton('Read names', () => log([...g.shadowRoot!.querySelectorAll('button')].map((b) => b.getAttribute('aria-label'))));",
  },
);
