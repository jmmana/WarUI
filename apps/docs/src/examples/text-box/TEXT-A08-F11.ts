import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A08-F11',
  'Autofill Styling',
  'The autofilled look follows a token.',
  {
    attributes: [['detect-autofill', true]],
    setup: (element) => {
      const demo = demoTools(element);
      demo.field.style.setProperty('--war-textbox-autofill-bg', 'ButtonFace');
      demo.button('Simulate autofill', () => {
        const input = demo.field.inputElement!;
        input.value = 'Ada';
        input.dispatchEvent(
          new AnimationEvent('animationstart', {
            animationName: 'war-autofill-start',
          }),
        );
      });
    },
  },
);
