import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A04-F10',
  'Object Values and Identity Comparison',
  'Values are objects compared by id.',
  {
    options: [
      { label: 'One', value: { id: 1 } },
      { label: 'Two', value: { id: 2 } },
    ],
    props: {
      value: { id: 2 },
      isValueEqual: (a: { id: number }, b: { id: number }) => a?.id === b?.id,
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
