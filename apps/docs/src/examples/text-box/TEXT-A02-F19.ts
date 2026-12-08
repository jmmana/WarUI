import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A02-F19',
  'Auto-Aligned Label Column',
  'All labels take the width of the widest one.',
  {
    setup: (element) => {
      const demo = demoTools(element);
      const group = demo.doc.createElement('div');
      group.setAttribute('data-war-label-placement', 'left');
      group.setAttribute('data-war-align-labels', '');
      demo.field.after(group);
      for (const text of ['City', 'Emergency contact telephone', 'Zip']) {
        const other = demo.doc.createElement('war-text-box');
        other.label = text;
        group.append(other);
      }
    },
  },
);
