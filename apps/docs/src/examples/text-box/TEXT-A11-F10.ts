import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A11-F10',
  'Scoped Overrides via the Cascade',
  'A wrapper restyles only the fields inside it.',
  {
    setup: (element) => {
      const demo = demoTools(element);
      const group = demo.doc.createElement('div');
      group.style.setProperty('--war-textbox-radius', '1.5rem');
      group.style.setProperty('--war-textbox-border-color', 'LinkText');
      demo.field.after(group);
      for (const text of ['Inside the scope']) {
        const other = demo.doc.createElement('war-text-box');
        other.label = text;
        group.append(other);
      }
    },
  },
);
