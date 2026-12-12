import { frameworkExample } from '../../lib/combo-framework.js';
import { livePanel } from '../../lib/combo-panels.js';

export default frameworkExample(
  'COMB-A08-F18',
  'Angular Reactive Forms Integration',
  'The adapter implements ControlValueAccessor, so formControlName, validators, statusChanges and disable() work. The panel mirrors value, status, errors, touched and dirty.',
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
