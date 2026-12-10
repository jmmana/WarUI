import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A12-F10',
  'Counter with grapheme, code point and UTF-16 modes',
  'count-mode picks the unit; war-count-change reports once per update.',
  {
    attributes: [
      ['multiline', true],
      ['counter', 'used'],
      ['maxlength', 5000],
      ['count-mode', 'grapheme'],
    ],
    setup: (element) => {
      const demo = demoTools(element);
      let changes = 0;
      demo.field.addEventListener('war-count-change', (event) => {
        changes++;
        demo.show({ ...(event as CustomEvent).detail, changes });
      });
      demo.button('Insert family emoji', () => {
        demo.field.value += '\u{1F468}\u200D\u{1F469}\u200D\u{1F467}';
      });
      for (const mode of ['grapheme', 'codepoint', 'utf16'] as const)
        demo.button(mode, () => {
          demo.field.countMode = mode;
        });
      demo.button('Load 100k sample', () => {
        demo.field.value = 'sample text '.repeat(8000);
      });
    },
  },
);
