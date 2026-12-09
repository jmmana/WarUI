import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A14-F14',
  'Missing Name Warning',
  'A field without label or aria-label warns in development.',
  {
    setup: (element) => {
      const demo = demoTools(element);
      demo.button('Create unnamed field', () => {
        const seen: string[] = [];
        const original = console.warn;
        console.warn = (m: string) => seen.push(m);
        const other = demo.doc.createElement('war-text-box');
        demo.field.after(other);
        requestAnimationFrame(() => {
          console.warn = original;
          other.remove();
          demo.show(seen);
        });
      });
    },
  },
);
