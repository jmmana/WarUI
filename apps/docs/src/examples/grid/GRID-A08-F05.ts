import type { Example } from '../../lib/examples.js';
import { mountColumnDemo, layoutColumns } from './_demo/column-demo.js';

const source =
  "const c = mountColumnDemo(target, {\n  columns: layoutColumns({ name: { flex: 1 }, company: { flex: 2 }, email: { flex: 1 } }).slice(0, 5),\n});\nc.demo.select('Container width', [['700', '700px'], ['900', '900px'], ['1100', '1100px']], (w) => c.layout.applyFlex(Number(w)), '900');\nc.layout.applyFlex(900);";

export default {
  featureId: 'GRID-A08-F05',
  title: 'Flex Column Widths',
  description:
    'Columns can declare a flex factor so they share the remaining horizontal space proportionally, while fixed-width columns keep their width. This gives a responsive layout without imperative fit calls.',
  expectedBehavior:
    'The flex columns split the remaining width in proportion to their flex values, and they recompute when the container width changes. If a user drag-resizes a flex column, that column becomes fixed at the new width, and the flex columns to its right redistribute the remaining space.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'columnDef.flex',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'columnDef.width',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Event',
      name: 'event:columnResized',
      description: 'Specified surface; shown here with the headless kit.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const c = mountColumnDemo(target, {
      columns: layoutColumns({
        name: { flex: 1 },
        company: { flex: 2 },
        email: { flex: 1 },
      }).slice(0, 5),
    });
    c.demo.select(
      'Container width',
      [
        ['700', '700px'],
        ['900', '900px'],
        ['1100', '1100px'],
      ],
      (w) => c.layout.applyFlex(Number(w)),
      '900',
    );
    c.layout.applyFlex(900);
  },
} satisfies Example;
