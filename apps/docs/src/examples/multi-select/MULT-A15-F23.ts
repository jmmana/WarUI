import { mountTemplateForms, templateSource } from '../../lib/multi-select-angular-demo.js';
import { formExample } from '../../lib/multi-select-form-example.js';

export default formExample({
  id: 'MULT-A15-F23',
  title: 'Angular Template-Driven ngModel',
  expected:
    'The model follows the selection, errors show required when empty and the form is valid only with a selection.',
  markup: [],
  sources: { angular: templateSource },
  setup: mountTemplateForms,
});
