import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A11-F11',
  '::part Selectors',
  'An outside stylesheet targets the field and label parts.',
  {
    setup: (element) => {
      const demo = demoTools(element);
      const style = demo.doc.createElement('style');
      style.textContent =
        '.parts-demo::part(field){border-width:3px;border-style:double}.parts-demo::part(label){text-transform:uppercase}';
      demo.field.before(style);
      demo.button('Toggle part styles', () =>
        demo.field.classList.toggle('parts-demo'),
      );
    },
  },
);
