import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A02-F18',
  'Form-Level Layout Defaults',
  'An ancestor sets placement and density for every field.',
  {
    setup: (element) => {
      const demo = demoTools(element);
      const group = demo.doc.createElement('div');
      group.setAttribute('data-war-label-placement', 'left');
      group.setAttribute('data-war-density', 'compact');
      group.setAttribute('data-war-label-width', '7rem');
      demo.field.after(group);
      for (const text of ['City', 'Postal code']) {
        const other = demo.doc.createElement('war-text-box');
        other.label = text;
        group.append(other);
      }
    },
  },
);
