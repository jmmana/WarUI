import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A12-F21',
  'Hostile Input',
  'Random, huge and malformed input never throws.',
  {
    attributes: [['maxlength', 20]],
    setup: (element) => {
      const demo = demoTools(element);
      demo.button('Fuzz 2000 inputs', () => {
        let failed = 0;
        for (let i = 0; i < 2000; i++) {
          try {
            demo.field.setValue(
              String.fromCharCode(
                ...Array.from({ length: i % 40 }, () =>
                  Math.floor(Math.random() * 65535),
                ),
              ),
            );
            void demo.field.validationMessage;
          } catch {
            failed++;
          }
        }
        demo.field.setValue('');
        return { inputs: 2000, exceptions: failed };
      });
    },
  },
);
