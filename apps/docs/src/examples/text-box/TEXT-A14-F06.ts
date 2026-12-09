import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A14-F06',
  'Recipe: Validation and Errors',
  'Runs the recipe: submit empty and assert the message.',
  {
    attributes: [['required', true]],
    setup: (element) => {
      const demo = demoTools(element);
      demo.button('Run recipe', () => {
        demo.field.reportValidity();
        requestAnimationFrame(() =>
          demo.show({
            passed:
              demo.field.inputElement!.getAttribute('aria-invalid') === 'true',
            message: demo.field.validationMessage,
          }),
        );
      });
    },
  },
);
