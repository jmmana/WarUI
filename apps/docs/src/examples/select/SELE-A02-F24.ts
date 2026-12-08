import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A02-F24',
  'Form integration and validation of multiple values',
  'Every value is submitted under the same name; two are required.',
  {
    attributes: [multi, ['min-selected', '2'], ['required', true]],
    options: plain,
    props: { validateOn: 'submit' },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    form: true,
  },
);
