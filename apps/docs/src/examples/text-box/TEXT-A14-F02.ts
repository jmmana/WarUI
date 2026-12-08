import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A14-F02',
  'Role-Based Queries',
  'The native input carries the role and accessible name.',
  {
    attributes: [['label', 'City']],
    setup: (element) => {
      const demo = demoTools(element);
      demo.button('Find textbox named City', () => {
        const input = demo.field.shadowRoot!.querySelector('input')!;
        return {
          role: 'textbox',
          name: input.labels?.[0]?.textContent?.trim(),
        };
      });
    },
  },
);
