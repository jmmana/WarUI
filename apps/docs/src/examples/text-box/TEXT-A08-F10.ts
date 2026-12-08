import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A08-F10',
  'Autofill UI Sync and Announcements',
  'Autofill floats the label, validates and can be announced.',
  {
    attributes: [
      ['detect-autofill', true],
      ['announce-autofill', true],
      ['label-placement', 'floating'],
      ['required', true],
    ],
    setup: (element) => {
      const demo = demoTools(element);
      demo.button('Simulate autofill', () => {
        const input = demo.field.inputElement!;
        input.value = 'Ada';
        input.dispatchEvent(
          new AnimationEvent('animationstart', {
            animationName: 'war-autofill-start',
          }),
        );
        requestAnimationFrame(() =>
          demo.show({
            value: demo.field.value,
            valid: demo.field.validity.valid,
          }),
        );
      });
    },
  },
);
