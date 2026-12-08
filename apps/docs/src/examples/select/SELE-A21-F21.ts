import { selectDemo } from '../../lib/select-demo-kit.js';

const carriers = ['DHL', 'Express', 'Post'];

export default selectDemo(
  'SELE-A21-F21',
  'Conditions from other fields',
  'Only watched fields re-evaluate availability.',
  {
    options: carriers,
    props: {
      watchFields: ['weight'],
      formValues: { weight: 5 },
      isOptionDisabled: (o: string, c: { formValues: { weight?: number } }) =>
        o === 'Express' && (c.formValues.weight ?? 0) > 30,
    },
    actions: {
      heavy: (el) => (el.formValues = { weight: 40 }),
      light: (el) => (el.formValues = { weight: 5 }),
    },
  },
);
