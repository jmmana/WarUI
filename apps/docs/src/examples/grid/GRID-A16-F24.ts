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
const panel = target.appendChild(document.createElement('div'));
const addLog = (label = 'Event log', _title?: string) => {
  const list = panel.appendChild(document.createElement('ol'));
  list.setAttribute('aria-label', label);
  return {
    element: list,
    add: (message: string) =>
      (list.appendChild(document.createElement('li')).textContent = message),
    clear: () => list.replaceChildren(),
    get size() {
      return list.children.length;
    },
  };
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
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Sales';
warGrid.rowData = createSales();
warGrid.columns = salesColumns;
warGrid.grouping = {
  groupBy: ['region', 'rep'],
  defaultExpanded: 1,
};
target.append(warGrid, panel);
const log = addLog('Grouping events');
let locked = false;
warGrid.groupingApi!.on('groupingChanged', (event) => {
  if (locked) event.preventDefault();
  log.add(
    \`groupingChanged to \${event.groupBy.join(', ')}\${locked ? ' (cancelled)' : ''}\`,
  );
});
warGrid.groupingApi!.on('groupExpandedChanged', (e) =>
  log.add(\`groupExpandedChanged \${e.path?.join(' / ') ?? 'all'}\`),
);
addToggle('Lock grouping', false, (on) => (locked = on));
addButton('Group by product', () =>
  warGrid.groupingApi!.setGroupBy(['product']),
);
addButton('Scroll to West / Diego', () => {
  const index = warGrid.groupingApi!.revealGroup(['West', 'Diego']);
  if (index >= 0) warGrid.view!.scrollToRow(index);
});
addButton('Count groups', () => {
  let count = 0;
  warGrid.groupingApi!.forEachGroup(() => count++);
  log.add(\`forEachGroup visited \${count} groups\`);
});
`;

export default {
  featureId: 'GRID-A16-F24',
  title: 'Grouping events and programmatic API',
  description:
    'A complete set of grouping events and methods lets applications react to and drive grouping, such as syncing with external filters, analytics opt-ins or custom toolbars. Group nodes can also be navigated programmatically.',
  expectedBehavior:
    'Drive grouping from code and watch the events; the lock cancels any regrouping.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'events.groupingChanged',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: 'events.groupExpandedChanged',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: 'events.groupRowClick',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: 'api.getGroupNode(path)',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { kit, demo } = mountGroupingDemo(target);
    const log = demo.log('Grouping events');
    let locked = false;
    kit.on('groupingChanged', (event) => {
      if (locked) event.preventDefault();
      log.add(
        `groupingChanged to ${event.groupBy.join(', ')}${locked ? ' (cancelled)' : ''}`,
      );
    });
    kit.on('groupExpandedChanged', (e) =>
      log.add(`groupExpandedChanged ${e.path?.join(' / ') ?? 'all'}`),
    );
    demo.toggle('Lock grouping', false, (on) => (locked = on));
    demo.button('Group by product', () => kit.setGroupBy(['product']));
    demo.button('Scroll to West / Diego', () => {
      const index = kit.revealGroup(['West', 'Diego']);
      if (index >= 0) demo.view.scrollToRow(index);
    });
    demo.button('Count groups', () => {
      let count = 0;
      kit.forEachGroup(() => count++);
      log.add(`forEachGroup visited ${count} groups`);
    });
  },
} satisfies Example;
