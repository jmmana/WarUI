import { selectDemo, later } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A06-F14',
  'Prefetch threshold tuning',
  'The next page starts 15 rows before the end, hiding latency.',
  {
    options: [],
    attributes: [
      ['paged', true],
      ['load-more-threshold', 15],
    ],
    props: {
      loader: (_query: string, ctx: { offset?: number }) =>
        later(
          Array.from(
            { length: 20 },
            (_, i) => `Row ${(ctx.offset ?? 0) + i + 1}`,
          ),
          700,
        ),
    },
    events: ['war-load-start'],
  },
);
