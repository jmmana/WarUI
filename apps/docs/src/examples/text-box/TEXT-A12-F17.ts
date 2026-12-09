import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A12-F17',
  'Leak-Free Teardown',
  'A removed field never emits its pending value.',
  {
    attributes: [['debounce-ms', 300]],
    setup: (element) => {
      const demo = demoTools(element);
      const type = (text: string) => {
        const input = demo.field.inputElement!;
        input.value = text;
        input.dispatchEvent(new Event('input'));
      };
      demo.button('Mount, type and remove 200 fields', () => {
        let late = 0;
        for (let i = 0; i < 200; i++) {
          const f = demo.doc.createElement('war-text-box');
          f.label = 'temp';
          f.debounceMs = 300;
          f.addEventListener('war-debounced-value-change', () => late++);
          demo.field.after(f);
          f.setValue('x', { emit: true });
          f.remove();
        }
        setTimeout(() => demo.show('events after removal: ' + late), 600);
      });
    },
  },
);
