import { selectDemo } from '../../lib/select-demo-kit.js';

const free = [
  { value: 'free', label: 'Free' },
  { value: 'pro', label: 'Pro' },
];

export default selectDemo(
  'SELE-A21-F07',
  'Disabled predicate',
  'Options without stock are disabled with the count as reason.',
  {
    options: free,
    props: {
      formValues: { stock: 3 },
      isOptionDisabled: (
        o: { value: string },
        c: { formValues: { stock?: number } },
      ) =>
        o.value === 'pro' && !c.formValues.stock
          ? { disabled: true, reason: 'Stock: 0' }
          : false,
    },
    actions: {
      'sell out': (el) => (el.formValues = { stock: 0 }),
      restock: (el) => (el.formValues = { stock: 3 }),
    },
  },
);
