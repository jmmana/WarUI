import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A12-F05',
  'IME Composition-Safe Emission',
  'Nothing is emitted during composition, one value after it.',
  {
    attributes: [['debounce-ms', 200]],
    setup: (element) => {
      const demo = demoTools(element);
      const log: string[] = [];
      for (const name of ['war-value-change', 'war-debounced-value-change'])
        demo.field.addEventListener(name, () => {
          log.push(name);
          demo.show(log);
        });
      demo.button('Simulate composition', () => {
        const input = demo.field.inputElement!;
        input.dispatchEvent(new CompositionEvent('compositionstart'));
        input.value = 'に';
        input.dispatchEvent(new Event('input'));
        input.value = '日本';
        input.dispatchEvent(new Event('input'));
        input.dispatchEvent(new CompositionEvent('compositionend'));
      });
    },
  },
);
