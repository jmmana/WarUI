import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A15-F08',
  'Custom validators',
  'Only Cherry passes.',
  {
    props: {
      validators: [
        (v: unknown) => (v === 'cherry' ? null : 'Only cherry is accepted'),
      ],
    },
    attributes: [['validate-on', 'change']],
    form: true,
  },
);
