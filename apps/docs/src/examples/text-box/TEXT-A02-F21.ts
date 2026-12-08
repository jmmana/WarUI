import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A02-F21',
  'Accessible Name and Description Matrix',
  'Switch layouts and variants: name and description stay linked.',
  {
    attributes: [
      ['helper-text', 'As on your passport'],
      ['required', true],
    ],
    setup: (element) => {
      const demo = demoTools(element);
      const read = () => {
        const input = demo.field.inputElement!;
        demo.show({
          name: demo.field.label,
          describedBy: input.getAttribute('aria-describedby'),
          required: input.required,
        });
      };
      for (const p of ['top', 'left', 'inline', 'floating', 'hidden'] as const)
        demo.button(p, () => {
          demo.field.labelPlacement = p;
          requestAnimationFrame(read);
        });
    },
  },
);
