import type { Example } from '../../lib/examples.js';
import { mountColumnDemo, layoutColumns } from './_demo/column-demo.js';

const source =
  "const c = mountColumnDemo(target, { columns: layoutColumns({ registered: { header: 'Date the account was first registered' } }) });\nlet wrap = true;\nlet lines = 3;\nconst apply = () =>\n  c.gridEl.querySelectorAll<HTMLElement>('[role=\"columnheader\"]').forEach((cell) => {\n    const label = cell.querySelector<HTMLElement>('.wgd-label');\n    if (!label) return;\n    cell.style.blockSize = wrap ? 'auto' : '';\n    label.style.whiteSpace = wrap ? 'normal' : '';\n    label.style.maxBlockSize = wrap ? `${lines * 1.5}em` : '';\n  });\nc.after(apply);\nc.demo.toggle('Wrap headers', true, (on) => {\n  wrap = on;\n  c.render();\n});\nc.demo.input('Max header lines', { type: 'number', value: '3', min: '1' }, (v) => {\n  lines = Number(v) || 1;\n  apply();\n});";

export default {
  featureId: 'GRID-A08-F29',
  title: 'Wrap headers and measure their height',
  description:
    'One option combines all automatic header wrapping and height proposals across A07 and A08. Each header band sizes to its tallest wrapped visible label or renderer within configured limits.',
  expectedBehavior:
    'A narrowed title wraps and its band grows to the measured height.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'wrapHeader',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'autoHeaderHeight',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'maxHeaderLines',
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
        registered: { header: 'Date the account was first registered' },
      }),
    });
    let wrap = true;
    let lines = 3;
    const apply = () =>
      c.gridEl
        .querySelectorAll<HTMLElement>('[role="columnheader"]')
        .forEach((cell) => {
          const label = cell.querySelector<HTMLElement>('.wgd-label');
          if (!label) return;
          cell.style.blockSize = wrap ? 'auto' : '';
          label.style.whiteSpace = wrap ? 'normal' : '';
          label.style.maxBlockSize = wrap ? `${lines * 1.5}em` : '';
        });
    c.after(apply);
    c.demo.toggle('Wrap headers', true, (on) => {
      wrap = on;
      c.render();
    });
    c.demo.input(
      'Max header lines',
      { type: 'number', value: '3', min: '1' },
      (v) => {
        lines = Number(v) || 1;
        apply();
      },
    );
  },
} satisfies Example;
