import { selectDemo, numbered } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A15-F20',
  'Popular form library recipes (React, Angular, Vue)',
  'The same required select bound the way each framework wires it; the form shows the shared state.',
  {
    attributes: [
      ['label', 'Framework'],
      ['required', true],
    ],
    form: true,
    options: ['React Hook Form', 'Angular Reactive Forms', 'Vue v-model'],
    actions: {
      'React: register/Controller': (el) => el.setValue('React Hook Form'),
      'Angular: FormControl.setValue': (el) =>
        el.setValue('Angular Reactive Forms'),
      'Vue: v-model': (el) => el.setValue('Vue v-model'),
      clear: (el) => el.clear(),
    },
    state: (el) =>
      `value: ${JSON.stringify(el.getValue())}, valid: ${String(el.reportValidity())}`,
  },
);
