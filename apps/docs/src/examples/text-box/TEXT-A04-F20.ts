import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A04-F20',
  'Validation Styling Hooks',
  'Severity tokens and state attributes drive the styling.',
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
      demo.field.style.setProperty(
        '--war-textbox-warning-border-color',
        'LinkText',
      );
      demo.button('Read state attributes', () => ({
        state: demo.field.dataset['validationState'],
        attributes: demo.field
          .getAttributeNames()
          .filter((n) => n.startsWith('data-')),
      }));
    },
  },
);
