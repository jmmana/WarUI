import { collectTextBoxErrors } from '@warlockcode/warui';
import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A04-F17',
  'Form Error Summary',
  'Lists errors in document order; each entry focuses its field.',
  {
    attributes: [
      ['required', true],
      ['label', 'First name'],
    ],
    setup: (element) => {
      const demo = demoTools(element);
      const make = (label: string, name: string) => {
        const other = demo.doc.createElement('war-text-box');
        other.label = label;
        other.name = name;
        demo.field.after(other);
        return other;
      };
      const last = make('Last name', 'last');
      last.required = true;
      const list = demo.doc.createElement('ul');
      demo.field.before(list);
      demo.button('Summarize', () => {
        list.replaceChildren(
          ...collectTextBoxErrors(demo.field.parentElement!).map((entry) => {
            const item = demo.doc.createElement('li');
            const link = demo.doc.createElement('a');
            link.href = '#';
            link.textContent = entry.label + ': ' + entry.message;
            link.addEventListener('click', (e) => {
              e.preventDefault();
              entry.field.focus();
            });
            item.append(link);
            return item;
          }),
        );
      });
    },
  },
);
