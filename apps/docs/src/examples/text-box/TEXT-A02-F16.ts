import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A02-F16',
  'Description Composition and External describedby Merging',
  'The helper text and the external paragraph are both read as the field description.',
  {
    attributes: [
      ['helper-text', 'Helper text.'],
      ['aria-describedby', 'external-hint'],
    ],
    setup(field) {
      const hint = field.ownerDocument.createElement('p');
      hint.id = 'external-hint';
      hint.textContent = 'External hint from the page.';
      field.before(hint);
    },
  },
);
