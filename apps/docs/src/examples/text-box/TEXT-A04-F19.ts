import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A04-F19',
  'Accessible Error Announcement',
  'aria-invalid appears only with a visible error and points to the message.',
  {
    attributes: [['required', true]],
    setup: (element) => {
      const demo = demoTools(element);
      demo.button('Read ARIA', () => {
        const input = demo.field.inputElement!;
        return {
          invalid: input.getAttribute('aria-invalid'),
          errormessage: input.getAttribute('aria-errormessage'),
        };
      });
      demo.button('Report validity', () => {
        demo.field.reportValidity();
      });
    },
  },
);
