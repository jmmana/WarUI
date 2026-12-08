import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A23-F03',
  'Focus and blur events',
  'Moving inside the control stays silent.',
  {
    options: plain,
    attributes: [['searchable', true]],
    props: { required: true, validateOn: 'blur' },
    events: ['war-focus', 'war-blur'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
