import { addActions, typeInto } from '../../lib/text-box-demo.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A01-F20',
  'IME composition-aware events',
  'During a composition war-input fires but war-value-change waits for the composition to end.',
  {
    attributes: [['label', 'Composition']],
    setup(field) {
      addActions(field, [
        [
          'Simulate composing',
          (box) => {
            const input = box.inputElement;
            if (!input) return;
            input.dispatchEvent(
              new CompositionEvent('compositionstart', {
                bubbles: true,
                composed: true,
              }),
            );
            typeInto(box, 'ni');
            typeInto(box, '你好');
            input.dispatchEvent(
              new CompositionEvent('compositionend', {
                bubbles: true,
                composed: true,
                data: '你好',
              }),
            );
          },
        ],
      ]);
    },
  },
);
