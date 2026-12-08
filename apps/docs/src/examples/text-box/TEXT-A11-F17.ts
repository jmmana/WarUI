import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A11-F17',
  'State Attributes as Styling Hooks',
  'The host exposes data-focused, data-filled, data-invalid and more.',
  {
    setup: (element) => {
      const demo = demoTools(element);
      const read = () =>
        demo.show(
          demo.field.getAttributeNames().filter((n) => n.startsWith('data-')),
        );
      demo.field.addEventListener('war-input', () =>
        requestAnimationFrame(read),
      );
      demo.button('Read states', read);
    },
  },
);
