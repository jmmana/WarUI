import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A13-F01',
  'Framework-Agnostic Web Component',
  'Created with plain DOM APIs, no framework.',
  {
    setup: (element) => {
      const demo = demoTools(element);
      demo.button('Create with document.createElement', () => {
        const other = demo.doc.createElement('war-text-box');
        other.label = 'Made by plain DOM';
        demo.field.after(other);
        return other.tagName;
      });
    },
  },
);
