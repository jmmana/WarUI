import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A08-F08',
  'Input Purpose Presets',
  'One purpose sets autocomplete, keyboard and capitalisation.',
  {
    setup: (element) => {
      const demo = demoTools(element);
      for (const p of ['email', 'one-time-code', 'name', 'tel'])
        demo.button(p, () => {
          const input = demo.field.inputElement!;
          for (const n of [
            'autocomplete',
            'inputmode',
            'enterkeyhint',
            'autocapitalize',
            'spellcheck',
          ])
            input.removeAttribute(n);
          demo.field.purpose = p;
          requestAnimationFrame(() =>
            demo.show(
              Object.fromEntries(
                [
                  'autocomplete',
                  'inputmode',
                  'enterkeyhint',
                  'autocapitalize',
                ].map((n) => [n, input.getAttribute(n)]),
              ),
            ),
          );
        });
    },
  },
);
