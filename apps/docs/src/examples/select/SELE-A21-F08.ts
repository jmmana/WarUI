import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A21-F08',
  'Hidden predicate',
  'Internal statuses show only for staff.',
  {
    options: ['Open', 'Closed', 'Internal review', 'Internal hold'],
    props: {
      formValues: { role: 'customer' },
      isOptionHidden: (o: string, c: { formValues: { role?: string } }) =>
        o.startsWith('Internal') && c.formValues.role !== 'staff',
    },
    actions: {
      staff: (el) => (el.formValues = { role: 'staff' }),
      customer: (el) => (el.formValues = { role: 'customer' }),
    },
  },
);
