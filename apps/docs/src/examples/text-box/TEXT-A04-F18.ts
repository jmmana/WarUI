import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A04-F18',
  'Cross-Field Validation',
  'The confirmation revalidates when the password changes.',
  {
    attributes: [
      ['label', 'Confirm password'],
      ['type', 'password'],
      ['depends-on', 'password'],
      ['validation-trigger', 'input'],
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
      const first = make('Password', 'password');
      first.type = 'password';
      demo.field.before(first);
      demo.field.rules = [
        {
          check: (v, other) =>
            v && v !== other('password') ? 'Passwords differ' : '',
        },
      ];
    },
  },
);
