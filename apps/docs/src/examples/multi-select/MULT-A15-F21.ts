import { formExample } from '../../lib/multi-select-form-example.js';
import { mountReactHookForm, reactHookFormSource } from '../../lib/multi-select-react-demo.js';

export default formExample({
  id: 'MULT-A15-F21',
  title: 'React Hook Form Integration',
  expected:
    'Errors from formState appear in the field, reset() restores ["js"], setValue updates the chips and a failed submit focuses the field.',
  markup: [],
  sources: { react: reactHookFormSource },
  setup: mountReactHookForm,
});
