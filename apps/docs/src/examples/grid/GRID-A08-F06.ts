import type { Example } from '../../lib/examples.js';
import { mountColumnDemo, layoutColumns } from './_demo/column-demo.js';

const source =
  "const c = mountColumnDemo(target, {\n  columns: layoutColumns({ name: { minWidth: 120, maxWidth: 260 }, company: { minWidth: 100, maxWidth: 220 } }),\n});\nconst column = c.picker('Column');\nconst result = c.demo.output('Resize result', '', 'Limits');\nfor (const [label, width] of [['Try 20px', 20], ['Try 900px', 900]] as const)\n  c.demo.button(label, () => {\n    const applied = c.layout.resize(column.value, width);\n    result.textContent = applied === width ? `${applied}px` : `Stopped at ${applied}px`;\n  });";

export default {
  featureId: 'GRID-A08-F06',
  title: 'Minimum and Maximum Width Limits',
  description:
    'Each column can set minWidth and maxWidth. Every sizing path respects them, including drag, autosize, fit and flex. This prevents columns from collapsing into uselessness or growing unbounded.',
  expectedBehavior:
    'Dragging stops at the limits, and a visual stop indicator shows on the handle. Autosize, fit and flex all clamp to the limits. When a flex column hits its maxWidth, the surplus space goes to the other flex columns.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'columnDef.minWidth',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'columnDef.maxWidth',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'gridOptions.defaultColumnDef.minWidth',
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
        name: { minWidth: 120, maxWidth: 260 },
        company: { minWidth: 100, maxWidth: 220 },
      }),
    });
    const column = c.picker('Column');
    const result = c.demo.output('Resize result', '', 'Limits');
    for (const [label, width] of [
      ['Try 20px', 20],
      ['Try 900px', 900],
    ] as const)
      c.demo.button(label, () => {
        const applied = c.layout.resize(column.value, width);
        result.textContent =
          applied === width ? `${applied}px` : `Stopped at ${applied}px`;
      });
  },
} satisfies Example;
