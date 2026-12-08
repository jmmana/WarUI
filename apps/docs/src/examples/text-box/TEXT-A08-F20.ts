import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A08-F20',
  'Inline Completion Hint',
  'Type hel then press Tab to accept the completion.',
  {
    attributes: [['inline-hint', 'hello world']],
    setup: (element) => {
      const demo = demoTools(element);
      demo.field.ariaDelegate = { 'aria-autocomplete': 'inline' };
      demo.on('war-value-change');
      demo.button('Type hel', () => {
        demo.field.setValue('hel');
      });
      demo.button('Accept', () => demo.field.acceptHint());
    },
  },
);
