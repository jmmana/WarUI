import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A18-F03',
  'Interpolated message functions',
  'A function builds the message.',
  {
    attributes: [
      ['multiple', true],
      ['tag-display', 'summary'],
    ],
    options: plain,
    props: {
      messages: {
        summary: ({ count }: { count: number }) =>
          count === 0 ? 'Nada elegido' : `Llevas ${count}`,
      },
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
