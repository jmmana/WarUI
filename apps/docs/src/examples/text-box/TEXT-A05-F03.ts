import type { WarTextBox } from '@warlockcode/warui';
import { check } from '../../lib/element-example.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A05-F03',
  'Keep or strip literals in the bound value',
  'With unmask the form value omits literals; the displayed value keeps them.',
  {
    attributes: [
      ['mask', '99-99-99'],
      ['name', 'code'],
      ['default-value', '12-34-56'],
    ],
    form: true,
    properties: (values) => ({ unmask: values.strip }),
    controls: [check('strip', 'Strip literals', true)],
    setup(field) {
      const raw = field.ownerDocument.createElement('p');
      const show = () => {
        raw.textContent = `rawValue: ${(field as WarTextBox).rawValue}`;
      };
      show();
      field.addEventListener('war-input', show);
      field.after(raw);
    },
  },
);
