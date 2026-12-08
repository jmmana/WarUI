import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A07-F08',
  'Wrap modes',
  'Switch between soft, off and break-anywhere wrapping.',
  {
    attributes: [['multiline', true]],
    setup: (element) => {
      const demo = demoTools(element);
      demo.field.setValue(
        'averyveryveryveryveryveryveryveryveryveryverylongword and more words that wrap',
      );
      for (const mode of ['soft', 'off', 'anywhere'] as const)
        demo.button(mode, () => {
          demo.field.wrap = mode;
          return 'wrap=' + mode;
        });
    },
  },
);
