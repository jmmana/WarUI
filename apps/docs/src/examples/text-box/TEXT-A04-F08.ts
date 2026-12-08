import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A04-F08',
  'Severity States',
  'Errors block validity; warnings and successes only inform.',
  {
    attributes: [['validation-trigger', 'input']],
    setup: (element) => {
      const demo = demoTools(element);
      demo.field.rules = [
        {
          check: (v) => (v && v.length < 8 ? 'Use at least 8 characters' : ''),
        },
        { check: (v) => (v && !/[0-9]/.test(v) ? 'Add a digit' : '') },
        {
          check: (v) =>
            v && !/[A-Z]/.test(v) ? 'A capital letter would be stronger' : '',
          severity: 'warning',
        },
        {
          check: (v) => (/[A-Z]/.test(v) ? 'Nice capital' : ''),
          severity: 'success',
        },
      ];
      const read = () =>
        demo.show({
          state: demo.field.validationState,
          valid: demo.field.validity.valid,
        });
      demo.field.addEventListener('war-input', () =>
        requestAnimationFrame(read),
      );
    },
  },
);
