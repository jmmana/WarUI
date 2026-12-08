import { textBoxContrast } from '@warlockcode/warui';
import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A11-F21',
  'Theme Builder with Contrast Check',
  'Pick colours, see the WCAG ratio and copy the exported CSS.',
  {
    setup: (element) => {
      const demo = demoTools(element);
      const pick = (label: string, value: string) => {
        const input = demo.doc.createElement('input');
        input.type = 'color';
        input.value = value;
        input.ariaLabel = label;
        demo.field.before(input);
        return input;
      };
      const text = pick('Text colour', '#' + '0'.repeat(6));
      const back = pick('Background colour', '#' + 'f'.repeat(6));
      const apply = () => {
        demo.field.style.setProperty('--war-textbox-fg', text.value);
        demo.field.style.setProperty('--war-textbox-bg', back.value);
        const ratio = textBoxContrast(text.value, back.value);
        demo.show(
          ratio.toFixed(2) +
            (ratio >= 4.5 ? ' passes AA ' : ' fails AA ') +
            'war-text-box { --war-textbox-fg: ' +
            text.value +
            '; --war-textbox-bg: ' +
            back.value +
            '; }',
        );
      };
      text.addEventListener('input', apply);
      back.addEventListener('input', apply);
      demo.button('Check and export', apply);
    },
  },
);
