import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A01-F26',
  'Custom selected display',
  'renderValue composes the trigger text.',
  {
    props: {
      value: 'cherry',
      renderValue: (o: { label: string } | null) =>
        `Fruit of the day: ${o?.label}`,
    },
  },
);
