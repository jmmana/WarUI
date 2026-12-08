import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A14-F05',
  'Recipe: Typing and Controlled Value',
  'Runs the recipe: type, receive the event, assign the value back.',
  {
    setup: (element) => {
      const demo = demoTools(element);
      const type = (text: string) => {
        const input = demo.field.inputElement!;
        input.value = text;
        input.dispatchEvent(new Event('input'));
      };
      demo.button('Run recipe', () => {
        let seen = '';
        demo.field.addEventListener(
          'war-value-change',
          (e) => {
            seen = (e as CustomEvent<{ value: string }>).detail.value;
          },
          { once: true },
        );
        type('Ada');
        return { passed: seen === 'Ada' && demo.field.value === 'Ada' };
      });
    },
  },
);
