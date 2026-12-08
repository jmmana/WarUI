import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A14-F03',
  'Part-Level Test IDs',
  'Each part gets an id derived from the host test id.',
  {
    attributes: [
      ['data-testid', 'qty'],
      ['helper-text', 'Units'],
      ['clearable', true],
    ],
    setup: (element) => {
      const demo = demoTools(element);
      demo.field.setValue('3');
      demo.button('List test ids', () =>
        [...demo.field.shadowRoot!.querySelectorAll('[data-testid]')].map((n) =>
          n.getAttribute('data-testid'),
        ),
      );
    },
  },
);
