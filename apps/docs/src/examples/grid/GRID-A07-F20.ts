import type { Example } from '../../lib/examples.js';
import { createCellStyler } from '@warlockcode/warui-core';
import { mountGridDemo } from './_demo/index.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  createCellStyler,
  defineWarGrid,
  type WarGridElement,
} from '@warlockcode/warui-core';

defineWarGrid();

const panel = target.appendChild(document.createElement('div'));
const addCode = (title: string, initial = '') => {
  const pre = panel.appendChild(document.createElement('pre'));
  pre.setAttribute('aria-label', title);
  pre.textContent = initial;
  return pre;
};
const toolbar = target.appendChild(document.createElement('div'));
const addButton = (
  label: string,
  run: () => void,
  _options?: { primary?: boolean; pressed?: boolean },
) => {
  const element = toolbar.appendChild(document.createElement('button'));
  element.type = 'button';
  element.textContent = label;
  element.addEventListener('click', run);
  return element;
};
const warnings: string[] = [];
const styler = createCellStyler({ onWarning: (m) => warnings.push(m) });
const rows = Array.from({ length: 100 }, (_, i) => ({
  id: i,
  server: \`node-\${i + 1}\`,
  load: (i * 29) % 101,
}));
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Servers';
warGrid.rowData = rows;
warGrid.columns = [
  { id: 'server', field: 'server', header: 'Server', width: 180 },
  { id: 'load', field: 'load', header: 'Utilization %', width: 180 },
];
warGrid.selectionMode = 'multiple';
warGrid.viewOptions = {
  renderCell(host, row, columnId) {
    if (columnId !== 'load') return false;
    const cell = host.parentElement!;
    styler.apply(
      cell,
      styler.resolve(
        row.load,
        row,
        (v) => ({
          backgroundColor: \`color-mix(in srgb, var(--war-color-danger) \${Math.round(Number(v) / 3)}%, transparent)\`,
        }),
        [{ when: (v) => Number(v) > 90, style: { fontWeight: 700 } }],
      ),
    );
    host.textContent = \`\${row.load}%\`;
    return true;
  },
};
target.append(warGrid, panel);
const out = addCode('Rejected styles');
addButton('Try an unsafe style', () => {
  styler.apply(document.createElement('div'), {
    background: 'url(javascript:alert(1))',
    position: 'fixed',
  });
  out.textContent = warnings.join('\\n');
});
`;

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
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
    {
      kind: 'Option',
      name: 'styleRules',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
    {
      kind: 'Option',
      name: 'rowStyle',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
    {
      kind: 'Option',
      name: 'allowedStyleProperties',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
  ],
  sources: gridSources(snippet),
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
