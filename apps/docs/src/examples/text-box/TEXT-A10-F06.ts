import { addActions, typeInto } from '../../lib/text-box-demo.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A10-F06',
  'IME composition state and events',
  'Simulated composition shows input events while the value event waits for the end.',
  {
    setup(field) {
      addActions(field, [
        [
          'Compose',
          (box) => {
            const input = box.inputElement;
            if (!input) return;
            input.dispatchEvent(
              new CompositionEvent('compositionstart', {
                bubbles: true,
                composed: true,
              }),
            );
            typeInto(box, 'に');
            typeInto(box, '日本');
            input.dispatchEvent(
              new CompositionEvent('compositionend', {
                bubbles: true,
                composed: true,
                data: '日本',
              }),
            );
          },
        ],
      ]);
    },
  },
);
