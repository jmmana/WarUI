import type { Example } from '../../lib/examples.js';
import { createCellStyler } from '@warlockcode/warui-core';
import { mountGridDemo } from './_demo/index.js';

const source =
  "import { createCellStyler } from '@warlockcode/warui-core';\nimport { mountGridDemo } from './_demo/index.js';\n\n    const warnings: string[] = [];\n    const styler = createCellStyler({ onWarning: (m) => warnings.push(m) });\n    const rows = Array.from({ length: 100 }, (_, i) => ({\n      id: i,\n      server: `node-${i + 1}`,\n      load: (i * 29) % 101,\n    }));\n    const demo = mountGridDemo(target, {\n      label: 'Servers',\n      data: rows,\n      columns: [\n        { id: 'server', field: 'server', header: 'Server', width: 180 },\n        { id: 'load', field: 'load', header: 'Utilization %', width: 180 },\n      ],\n      renderCell(host, row, columnId) {\n        if (columnId !== 'load') return false;\n        const cell = host.parentElement!;\n        styler.apply(\n          cell,\n          styler.resolve(\n            row.load,\n            row,\n            (v) => ({ backgroundColor: `color-mix(in srgb, var(--war-color-danger) ${Math.round(Number(v) / 3)}%, transparent)` }),\n            [{ when: (v) => Number(v) > 90, style: { fontWeight: 700 } }],\n          ),\n        );\n        host.textContent = `${row.load}%`;\n        return true;\n      },\n    });\n    const out = demo.code('Rejected styles');\n    demo.button('Try an unsafe style', () => {\n      styler.apply(document.createElement('div'), { background: 'url(javascript:alert(1))', position: 'fixed' });\n      out.textContent = warnings.join('\\n');\n    });";

export default {
  featureId: 'GRID-A07-F20',
  title: 'Rule-driven inline cell styles',
  description:
    '`cellStyle` and `styleRules` apply inline style objects computed from values. These are useful for dynamic values such as heatmap backgrounds where precomputed classes are impractical. Styles are restricted to a safe CSS property allowlist and are CSP-compatible because they are applied via the CSSOM rather than style attributes.',
  expectedBehavior:
    'Utilization cells get a heat color computed from the value through CSSOM setters; unsafe values and properties are dropped with a warning.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'cellStyle',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'styleRules',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'rowStyle',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'allowedStyleProperties',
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
    const warnings: string[] = [];
    const styler = createCellStyler({ onWarning: (m) => warnings.push(m) });
    const rows = Array.from({ length: 100 }, (_, i) => ({
      id: i,
      server: `node-${i + 1}`,
      load: (i * 29) % 101,
    }));
    const demo = mountGridDemo(target, {
      label: 'Servers',
      data: rows,
      columns: [
        { id: 'server', field: 'server', header: 'Server', width: 180 },
        { id: 'load', field: 'load', header: 'Utilization %', width: 180 },
      ],
      renderCell(host, row, columnId) {
        if (columnId !== 'load') return false;
        const cell = host.parentElement!;
        styler.apply(
          cell,
          styler.resolve(
            row.load,
            row,
            (v) => ({
              backgroundColor: `color-mix(in srgb, var(--war-color-danger) ${Math.round(Number(v) / 3)}%, transparent)`,
            }),
            [{ when: (v) => Number(v) > 90, style: { fontWeight: 700 } }],
          ),
        );
        host.textContent = `${row.load}%`;
        return true;
      },
    });
    const out = demo.code('Rejected styles');
    demo.button('Try an unsafe style', () => {
      styler.apply(document.createElement('div'), {
        background: 'url(javascript:alert(1))',
        position: 'fixed',
      });
      out.textContent = warnings.join('\n');
    });
  },
} satisfies Example;
