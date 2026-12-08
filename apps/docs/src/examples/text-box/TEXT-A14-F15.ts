import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A14-F15',
  'Controlled Misuse Warnings',
  'setValue on a controlled field is refused with a warning.',
  {
    setup: (element) => {
      const demo = demoTools(element);
      demo.button('Misuse a controlled field', () => {
        const seen: string[] = [];
        const original = console.warn;
        console.warn = (m: string) => seen.push(m);
        const other = demo.doc.createElement('war-text-box');
        other.label = 'Controlled';
        other.value = 'a';
        demo.field.after(other);
        requestAnimationFrame(() => {
          other.setValue('b');
          console.warn = original;
          demo.show(seen);
        });
      });
    },
  },
);
