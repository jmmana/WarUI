import type { Example } from '../../lib/examples.js';
import { mountColumnDemo, layoutColumns } from './_demo/column-demo.js';

const source =
  "const c = mountColumnDemo(target, {\n  columns: layoutColumns({ address: { priority: 3 }, phone: { priority: 2 }, email: { priority: 1 } }),\n  view: { selection: 'single' },\n});\nconst details = c.demo.code('Hidden fields of the focused row');\nlet row = 0;\nconst show = () => {\n  const data = c.demo.grid.getVisibleRows()[row];\n  details.textContent = c.layout.autoHidden().map((id) => `${id}: ${String(data?.[id as 'email'])}`).join('\\n') || 'Nothing is hidden';\n};\nc.demo.select('Container width', [['2000', 'Wide'], ['900', 'Narrow']], (w) => c.layout.applyResponsive(Number(w)));\nc.gridEl.addEventListener('focusin', (event) => {\n  const line = (event.target as HTMLElement).closest<HTMLElement>('[data-row]');\n  if (line) row = Number(line.dataset.row);\n  show();\n});\nc.after(show);";

export default {
  featureId: 'GRID-A08-F34',
  title: 'Responsive hidden-field details',
  description:
    'A responsive expander shows hidden fields for one record as a title-value list or editable form. This combines both adaptive-detail and responsive-collapse proposals.',
  expectedBehavior:
    'At narrow width the detail view includes the eligible hidden fields.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'responsiveDetails',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'detailsMode',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'toggleRowDetails()',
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
        address: { priority: 3 },
        phone: { priority: 2 },
        email: { priority: 1 },
      }),
      view: { selection: 'single' },
    });
    const details = c.demo.code('Hidden fields of the focused row');
    let row = 0;
    const show = () => {
      const data = c.demo.grid.getVisibleRows()[row];
      details.textContent =
        c.layout
          .autoHidden()
          .map((id) => `${id}: ${String(data?.[id as 'email'])}`)
          .join('\n') || 'Nothing is hidden';
    };
    c.demo.select(
      'Container width',
      [
        ['2000', 'Wide'],
        ['900', 'Narrow'],
      ],
      (w) => c.layout.applyResponsive(Number(w)),
    );
    c.gridEl.addEventListener('focusin', (event) => {
      const line = (event.target as HTMLElement).closest<HTMLElement>(
        '[data-row]',
      );
      if (line) row = Number(line.dataset.row);
      show();
    });
    c.after(show);
  },
} satisfies Example;
