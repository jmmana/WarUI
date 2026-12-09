import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A13-F15',
  'Validation State Bridge',
  'One event carries the visible state to any form library.',
  {
    attributes: [['required', true]],
    setup: (element) => {
      const demo = demoTools(element);
      demo.on('war-validation-change');
      demo.button('Report validity', () => {
        demo.field.reportValidity();
      });
    },
  },
);
