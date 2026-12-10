import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';
import type { WarTextBox } from '@warlockcode/warui';

export default textBoxExample(
  'TEXT-A13-F17',
  'Value parsing and formatting',
  'Digits are grouped when the field blurs and ungrouped when it takes focus.',
  {
    setup: (element) => {
      const demo = demoTools(element);
      const box = demo.field as WarTextBox;
      box.formatOnBlur = (v) =>
        v.replace(/\D/g, '').replace(/(\d{3})(?=\d)/g, '$1 ');
      box.parseOnFocus = (v) => v.replace(/\D/g, '');
      box.addEventListener('blur', () => demo.show(`shown: ${box.value}`));
    },
  },
);
