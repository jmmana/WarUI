import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A01-F10',
  'Custom equality',
  'The preset value is a clone; isValueEqual matches it by id.',
  {
    options: [
      { id: 1, label: 'Home' },
      { id: 2, label: 'Work' },
    ],
    props: {
      value: { id: 2 },
      isValueEqual: (a: { id: number }, b: { id: number }) => a.id === b.id,
    },
    state: (e) => `value: ${JSON.stringify(e.value)}`,
  },
);
