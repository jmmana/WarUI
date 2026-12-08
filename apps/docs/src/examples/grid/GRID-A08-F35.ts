import type { Example } from '../../lib/examples.js';
import { mountColumnDemo } from './_demo/column-demo.js';

const source =
  "const c = mountColumnDemo(target);\nlet from: 'header' | 'cells' = 'cells';\nc.demo.select('Measure from', [['cells', 'Header and cells'], ['header', 'Header only']], (v) => (from = v as 'header'));\nc.demo.button('Autosize all columns', () => c.layout.autosize(c.layout.visible().map((x) => x.id), (id) => c.textWidth(id, from)));";

export default {
  featureId: 'GRID-A08-F35',
  title: 'Selectable autosize measurement source',
  description:
    'Autosize accepts a source policy for headers, footers, data or all. The computed size passes through normal min and max constraints.',
  expectedBehavior:
    'Header-only and footer-only produce their respective expected fixture widths.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'autosizeColumns()',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'autosizeSource',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'autosizeSample',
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
    const c = mountColumnDemo(target);
    let from: 'header' | 'cells' = 'cells';
    c.demo.select(
      'Measure from',
      [
        ['cells', 'Header and cells'],
        ['header', 'Header only'],
      ],
      (v) => (from = v as 'header'),
    );
    c.demo.button('Autosize all columns', () =>
      c.layout.autosize(
        c.layout.visible().map((x) => x.id),
        (id) => c.textWidth(id, from),
      ),
    );
  },
} satisfies Example;
