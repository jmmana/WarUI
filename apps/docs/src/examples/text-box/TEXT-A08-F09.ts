import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A08-F09',
  'Browser Autofill Detection',
  'Autofilled values reach the field and raise war-autofill.',
  {
    attributes: [
      ['detect-autofill', true],
      ['autocomplete', 'name'],
      ['name', 'name'],
    ],
    setup: (element) => {
      const demo = demoTools(element);
      demo.on('war-autofill');
      demo.button('Simulate autofill', () => {
        const input = demo.field.inputElement!;
        input.value = 'Ada Lovelace';
        input.dispatchEvent(
          new AnimationEvent('animationstart', {
            animationName: 'war-autofill-start',
          }),
        );
      });
    },
  },
);
