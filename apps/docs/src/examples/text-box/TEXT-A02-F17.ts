import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A02-F17',
  'Info Hint Button',
  'A button next to the label toggles an explanation; Escape closes it.',
  {
    attributes: [['info-hint', 'Found on the first page of your passport.']],
    setup: (element) => {
      const demo = demoTools(element);
      demo.button('Toggle hint', () =>
        demo.field
          .shadowRoot!.querySelector<HTMLElement>('[part~="info-hint"]')!
          .click(),
      );
    },
  },
);
