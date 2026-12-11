import { selectDemo, later } from '../../lib/select-demo-kit.js';

const page = (offset: number) =>
  offset >= 60
    ? []
    : Array.from({ length: 20 }, (_, i) => `Row ${offset + i + 1}`);

export default selectDemo(
  'SELE-A14-F17',
  'Infinite scroll with paged loading',
  'Scroll to the end: the loader is asked for the next offset.',
  {
    options: [],
    attributes: [['paged', true]],
    props: {
      loader: (_query: string, ctx: { offset?: number }) =>
        later(page(ctx.offset ?? 0), 500),
    },
    events: ['war-load'],
  },
);
