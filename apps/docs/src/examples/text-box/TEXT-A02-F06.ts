import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A02-F06',
  'Floating Label',
  'The label rests inside the field and floats on focus or when filled.',
  {
    attributes: [['label-placement', 'floating']],
    setup: (element) => {
      const demo = demoTools(element);
      demo.button('Fill', () => demo.field.setValue('Ada Lovelace'));
      demo.button('Clear', () => demo.field.setValue(''));
    },
  },
);
