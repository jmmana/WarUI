import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A08-F24',
  'Form integration for created and free-text values',
  'Created tags are submitted with the form.',
  {
    attributes: [['creatable', true], multi, ['required', true]],
    options: plain,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    form: true,
  },
);
