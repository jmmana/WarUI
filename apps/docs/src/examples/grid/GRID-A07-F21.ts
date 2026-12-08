import type { Example } from '../../lib/examples.js';
import {
  createCellStyler,
  createConditionalFormat,
} from '@warlockcode/warui-core';
import { mountGridDemo } from './_demo/index.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  createCellStyler,
  createConditionalFormat,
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
const rows = Array.from({ length: 100 }, (_, i) => ({
  id: i,
  rep: \`Rep \${i + 1}\`,
  attainment: 40 + ((i * 31) % 90),
  trend: ((i * 13) % 21) - 10,
}));
const format = createConditionalFormat({
  getRows: () => rows,
  rules: [
    {
      id: 'scale',
      columnId: 'attainment',
      type: 'colorScale',
      tones: ['danger', 'warning', 'success'],
    },
    { id: 'arrows', columnId: 'trend', type: 'iconSet', set: 'arrows' },
  ],
});
const styler = createCellStyler();
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Sales reps';
warGrid.rowData = rows;
warGrid.columns = [
  { id: 'rep', field: 'rep', header: 'Rep', width: 160 },
  {
    id: 'attainment',
    field: 'attainment',
    header: 'Attainment %',
    width: 160,
  },
  { id: 'trend', field: 'trend', header: 'Trend', width: 140 },
];
warGrid.selectionMode = 'multiple';
warGrid.viewOptions = {
  renderCell(host, _row, columnId, value) {
    const result = format.evaluate(columnId, value);
    styler.apply(host.parentElement!, result.style);
    if (!result.icon) return false;
    const icon = document.createElement('span');
    icon.setAttribute('role', 'img');
    icon.setAttribute('aria-label', result.icon.label);
    icon.textContent = result.icon.symbol;
    host.append(icon, \` \${String(value)}\`);
    return true;
  },
};
target.append(warGrid, panel);
const state = addCode('Saved rules');
const sync = () => {
  state.textContent = format.getState();
  warGrid.view!.refresh();
};
addToggle('Data bar on attainment', false, (on) => {
  if (on)
    format.addRule({ id: 'bar', columnId: 'attainment', type: 'dataBar' });
  else format.removeRule('bar');
  sync();
});
addToggle('Top 10 attainment', false, (on) => {
  if (on)
    format.addRule({
      id: 'top',
      columnId: 'attainment',
      type: 'topN',
      n: 10,
      tone: 'primary',
    });
  else format.removeRule('top');
  sync();
});
sync();
`;

export default {
  featureId: 'GRID-A07-F21',
  title: 'Conditional formatting presets',
  description:
    '`conditionalFormat` is a declarative feature for spreadsheet-style formatting with color scales, data bars, icon sets and top/bottom-N or above-average rules. It computes column statistics automatically. An optional end-user rules editor lets non-developers create rules at runtime and persist them in grid state.',
  expectedBehavior:
    'Attainment has a three color scale and Trend an arrow icon set with text alternatives. Rules can be toggled and are saved as plain JSON.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'conditionalFormat',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
    {
      kind: 'Option',
      name: 'ConditionalRule',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
    {
      kind: 'Option',
      name: 'colorScale',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
    {
      kind: 'Option',
      name: 'dataBar',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = Array.from({ length: 100 }, (_, i) => ({
      id: i,
      rep: `Rep ${i + 1}`,
      attainment: 40 + ((i * 31) % 90),
      trend: ((i * 13) % 21) - 10,
    }));
    const format = createConditionalFormat({
      getRows: () => rows,
      rules: [
        {
          id: 'scale',
          columnId: 'attainment',
          type: 'colorScale',
          tones: ['danger', 'warning', 'success'],
        },
        { id: 'arrows', columnId: 'trend', type: 'iconSet', set: 'arrows' },
      ],
    });
    const styler = createCellStyler();
    const demo = mountGridDemo(target, {
      label: 'Sales reps',
      data: rows,
      columns: [
        { id: 'rep', field: 'rep', header: 'Rep', width: 160 },
        {
          id: 'attainment',
          field: 'attainment',
          header: 'Attainment %',
          width: 160,
        },
        { id: 'trend', field: 'trend', header: 'Trend', width: 140 },
      ],
      renderCell(host, _row, columnId, value) {
        const result = format.evaluate(columnId, value);
        styler.apply(host.parentElement!, result.style);
        if (!result.icon) return false;
        const icon = document.createElement('span');
        icon.setAttribute('role', 'img');
        icon.setAttribute('aria-label', result.icon.label);
        icon.textContent = result.icon.symbol;
        host.append(icon, ` ${String(value)}`);
        return true;
      },
    });
    const state = demo.code('Saved rules');
    const sync = () => {
      state.textContent = format.getState();
      demo.view.refresh();
    };
    demo.toggle('Data bar on attainment', false, (on) => {
      if (on)
        format.addRule({ id: 'bar', columnId: 'attainment', type: 'dataBar' });
      else format.removeRule('bar');
      sync();
    });
    demo.toggle('Top 10 attainment', false, (on) => {
      if (on)
        format.addRule({
          id: 'top',
          columnId: 'attainment',
          type: 'topN',
          n: 10,
          tone: 'primary',
        });
      else format.removeRule('top');
      sync();
    });
    sync();
  },
} satisfies Example;
