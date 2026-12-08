import { addActions } from '../../lib/text-box-demo.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A04-F14',
  'Programmatic Validation API',
  'checkValidity is silent while reportValidity also shows the message.',
  {
    attributes: [['required', true]],
    setup(field) {
      const out = field.ownerDocument.createElement('p');
      field.after(out);
      addActions(field, [
        [
          'checkValidity',
          (box) => {
            out.textContent = String(box.checkValidity());
          },
        ],
        [
          'reportValidity',
          (box) => {
            out.textContent = String(box.reportValidity());
          },
        ],
      ]);
    },
  },
);
