import { frameworkExample } from '../../lib/combo-framework.js';
import { livePanel } from '../../lib/combo-panels.js';

export default frameworkExample(
  'COMB-A08-F20',
  'Vue Integration with v-model and VeeValidate',
  'v-model carries the value and a schema can demand at least two skills. Touched, dirty and valid meta stay in step with the component.',
  {
    form: `form = new FormGroup({ skills: new FormControl([], [Validators.required]) });`,
    vue: `const { value, meta, handleBlur } = useField('skills', rules);`,
  },
  {
    options: ['TypeScript', 'Rust', 'Go', 'Python'],
    setup: (box) => {
      box.multiple = true;
      box.required = true;
      box.minSelected = 2;
    },
    panel: (doc, box) =>
      livePanel(doc, box, ['war-change', 'war-state-change'], (b) => ({
        value: b.selectedValues,
        valid: b.checkValidity(),
        errors: b.validationMessage,
        touched: b.touched,
        dirty: b.dirty,
      })),
  },
);
