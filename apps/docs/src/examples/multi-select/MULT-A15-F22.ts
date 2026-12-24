import { mountReactiveForms, reactiveSource } from '../../lib/multi-select-angular-demo.js';
import { formExample } from '../../lib/multi-select-form-example.js';

export default formExample({
  id: 'MULT-A15-F22',
  title: 'Angular Reactive Forms Integration',
  expected:
    'Status, errors, touched and dirty show live; disabling through the control greys the field and leaves it out of value.',
  markup: [],
  sources: { angular: reactiveSource },
  setup: mountReactiveForms,
});
