import type { Example } from '../../lib/examples.js';
import { renderRatingCell } from '@warlockcode/warui-core';
import { mountGridDemo } from './_demo/index.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  defineWarGrid,
  renderRatingCell,
  type WarGridElement,
} from '@warlockcode/warui-core';

defineWarGrid();

const panel = target.appendChild(document.createElement('div'));
const addOutput = (label: string, initial = '', _title?: string) => {
  const result = panel.appendChild(document.createElement('output'));
  result.setAttribute('aria-label', label);
  result.value = initial;
  return result;
};
const toolbar = target.appendChild(document.createElement('div'));
const addField = (label: string, control: HTMLElement) => {
  const wrapper = toolbar.appendChild(document.createElement('label'));
  wrapper.append(label + ' ', control);
  return control;
};
const addToggle = (
  label: string,
  checked: boolean,
  onChange: (checked: boolean) => void,
) => {
  const box = document.createElement('input');
  box.type = 'checkbox';
  box.checked = checked;
  box.addEventListener('input', () => onChange(box.checked));
  addField(label, box);
  return box;
};
const rows = Array.from({ length: 40 }, (_, i) => ({
  id: i,
  vendor: \`Vendor \${i + 1}\`,
  score: (i % 11) / 2,
}));
let editable = false;
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Vendors';
warGrid.rowData = rows;
warGrid.columns = [
  { id: 'vendor', field: 'vendor', header: 'Vendor', width: 200 },
  { id: 'score', field: 'score', header: 'Rating', width: 170 },
];
warGrid.selectionMode = 'multiple';
warGrid.viewOptions = {
  renderCell(host, row, columnId) {
    if (columnId !== 'score') return false;
    renderRatingCell(host, row.score, {
      precision: 0.5,
      label: \`\${row.vendor} rating\`,
      ...(editable && {
        onCommit: (value: number) => {
          row.score = value;
          saved.value = \`\${row.vendor}: \${value}\`;
        },
      }),
    });
    return true;
  },
};
target.append(warGrid, panel);
const saved = addOutput('Committed rating', 'Nothing committed yet');
addToggle('Editable', false, (on) => {
  editable = on;
  warGrid.view!.refresh();
});
`;

export default {
  featureId: 'GRID-A07-F11',
  title: 'Rating column type',
  description:
    "`type: 'rating'` displays a numeric score as stars or another icon set, with half or fractional precision. When the column is editable, users can set a rating by click or keyboard.",
  expectedBehavior:
    'Stars show each vendor score to half precision. Turn on editing, then click a star or use the arrow keys and Enter; hovering only previews.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'type',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
    {
      kind: 'Option',
      name: "'rating'",
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
    {
      kind: 'Option',
      name: 'max',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
    {
      kind: 'Option',
      name: 'precision',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = Array.from({ length: 40 }, (_, i) => ({
      id: i,
      vendor: `Vendor ${i + 1}`,
      score: (i % 11) / 2,
    }));
    let editable = false;
    const demo = mountGridDemo(target, {
      label: 'Vendors',
      data: rows,
      columns: [
        { id: 'vendor', field: 'vendor', header: 'Vendor', width: 200 },
        { id: 'score', field: 'score', header: 'Rating', width: 170 },
      ],
      renderCell(host, row, columnId) {
        if (columnId !== 'score') return false;
        renderRatingCell(host, row.score, {
          precision: 0.5,
          label: `${row.vendor} rating`,
          ...(editable && {
            onCommit: (value: number) => {
              row.score = value;
              saved.value = `${row.vendor}: ${value}`;
            },
          }),
        });
        return true;
      },
    });
    const saved = demo.output('Committed rating', 'Nothing committed yet');
    demo.toggle('Editable', false, (on) => {
      editable = on;
      demo.view.refresh();
    });
  },
} satisfies Example;
