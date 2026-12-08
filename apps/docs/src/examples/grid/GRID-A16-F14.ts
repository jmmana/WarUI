import type { Example } from '../../lib/examples.js';
import { mountGroupingDemo } from './_demo/grouping-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  defineWarGrid,
  type GroupingColumn,
  type WarGridColumn,
  type WarGridElement,
} from '@warlockcode/warui-core';

defineWarGrid();

const createSales = (count = 240) =>
  Array.from({ length: count }, (_, i) => {
    const units = 1 + ((i * 7) % 23);
    const price = 10 + ((i * 13) % 40);
    return {
      id: i,
      region: ['North', 'South', 'East', 'West'][(i * 5) % 4]!,
      rep: ['Ada', 'Bruno', 'Celia', 'Diego', 'Elena'][(i * 3) % 5]!,
      product: ['Anvil', 'Bolt', 'Crate'][i % 3]!,
      date: new Date(Date.UTC(2025, i % 18, 1 + (i % 27)))
        .toISOString()
        .slice(0, 10),
      units,
      price,
      revenue: units * price,
    };
  });
const salesColumns: (GroupingColumn<any> & WarGridColumn<any>)[] = [
  { id: 'region', header: 'Region' },
  { id: 'rep', header: 'Rep' },
  { id: 'product', header: 'Product' },
  { id: 'date', header: 'Date' },
  { id: 'units', header: 'Units', aggregate: 'sum' },
  { id: 'revenue', header: 'Revenue', aggregate: 'sum' },
];
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Sales';
warGrid.rowData = createSales();
warGrid.columns = salesColumns;
warGrid.grouping = {
  groupBy: ['region', 'rep'],
  defaultExpanded: 1,
  renderGroup(host, row, columnId, kit) {
    if (columnId !== '__group' || row.kind !== 'group') return false;
    const total = Number(kit.getGrandTotal().revenue);
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.tabIndex = -1;
    toggle.className = 'wg-toggle';
    toggle.textContent = row.expanded ? '▾' : '▸';
    toggle.setAttribute(
      'aria-label',
      \`\${row.expanded ? 'Collapse' : 'Expand'} \${row.label}\`,
    );
    toggle.addEventListener('click', (event) => {
      event.stopPropagation();
      kit.toggle(row.path);
    });
    const wrap = document.createElement('span');
    wrap.style.paddingInlineStart = \`\${row.level * 16}px\`;
    if (row.level === 0) {
      const share = Math.round((Number(row.aggregates.revenue) / total) * 100);
      const bar = document.createElement('progress');
      bar.max = 100;
      bar.value = share;
      bar.style.width = '60px';
      bar.setAttribute('aria-label', \`\${row.label} share \${share}%\`);
      wrap.append(toggle, \` \${row.label} \`, bar, \` \${share}%\`);
    } else wrap.append(toggle, \` \${row.label} · \${row.count} sales\`);
    host.append(wrap);
    return true;
  },
};
target.append(warGrid);
`;

export default {
  featureId: 'GRID-A16-F14',
  title: 'Group row templates',
  description:
    'Developers can supply a template or render function for group rows to show custom content such as badges, progress bars or inline aggregates. The template receives the group key, level, count, aggregates and expansion state.',
  expectedBehavior:
    'Group rows use a custom template with a share bar; region rows have their own template and keep the toggle.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'options.grouping.groupRowTemplate',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: 'options.grouping.groupRowTemplateByLevel',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: 'GroupRowContext {key, level, path, count, aggregates, expanded}',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    mountGroupingDemo(target, {
      renderGroup(host, row, columnId, kit) {
        if (columnId !== '__group' || row.kind !== 'group') return false;
        const total = Number(kit.getGrandTotal().revenue);
        const toggle = document.createElement('button');
        toggle.type = 'button';
        toggle.tabIndex = -1;
        toggle.className = 'wg-toggle';
        toggle.textContent = row.expanded ? '▾' : '▸';
        toggle.setAttribute(
          'aria-label',
          `${row.expanded ? 'Collapse' : 'Expand'} ${row.label}`,
        );
        toggle.addEventListener('click', (event) => {
          event.stopPropagation();
          kit.toggle(row.path);
        });
        const wrap = document.createElement('span');
        wrap.style.paddingInlineStart = `${row.level * 16}px`;
        if (row.level === 0) {
          const share = Math.round(
            (Number(row.aggregates.revenue) / total) * 100,
          );
          const bar = document.createElement('progress');
          bar.max = 100;
          bar.value = share;
          bar.style.width = '60px';
          bar.setAttribute('aria-label', `${row.label} share ${share}%`);
          wrap.append(toggle, ` ${row.label} `, bar, ` ${share}%`);
        } else wrap.append(toggle, ` ${row.label} · ${row.count} sales`);
        host.append(wrap);
        return true;
      },
    });
  },
} satisfies Example;
