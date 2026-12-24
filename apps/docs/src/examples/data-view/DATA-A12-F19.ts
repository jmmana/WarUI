import { dataviewExample } from '../../lib/data-view-example.js';
import { createButton, createPanel, createViewBus, setBusTable } from '../../lib/data-view-bus-demo.js';
import { createSelect, createToggle } from '../../lib/data-view-state-demo.js';

interface Bar {
  group: string | null;
  [measure: string]: unknown;
}

interface Aggregates {
  groups: Bar[];
  filters: string[];
  partial: boolean;
}

export default dataviewExample({
  id: 'DATA-A12-F19',
  title: 'Linked Chart Panel (Cross-Filtering)',
  expected:
    'The bars add up every filtered row. Activating a bar filters the list by that value and shows a chip; removing the chip brings every bar back. With remote data that is not all loaded the chart says the totals are partial.',
  controls: [],
  attributes: () => [['layout', 'table']],
  setup(element) {
    const doc = element.ownerDocument;
    setBusTable(element, 60);
    const groupBy = createSelect(element, 'Group by', ['team', 'name']);
    const measure = createSelect(element, 'Measure', ['sum', 'count']);
    const filters = createToggle(element, 'Chart click filters the list', true);
    const chart = createPanel(element, 'Salary chart');
    let picked: string | null | undefined;
    let bus: ReturnType<typeof createViewBus>;
    const clear = () => {
      picked = undefined;
      bus.publish('cmd:clearFilter', { origin: 'chart' });
    };
    const draw = (data: Aggregates) => {
      const key = `${measure.value}:salary`;
      const bars = data.groups.slice(0, 50);
      const top = Math.max(1, ...bars.map((bar) => Number(bar[key]) || 0));
      chart.replaceChildren();
      if (data.filters.includes('chart') && picked !== undefined)
        chart.append(createButton(doc, `Remove filter ${picked ?? 'no value'}`, clear));
      for (const bar of bars) {
        const value = Number(bar[key]) || 0;
        const { group } = bar;
        const name = group ?? 'No value';
        const button = createButton(doc, `${name}, ${value.toLocaleString()}`, () => {
          if (!filters.checked) return;
          picked = group;
          bus.publish('cmd:setFilter', { field: groupBy.value, value: group, origin: 'chart' });
        });
        button.setAttribute('aria-label', `${name}, ${value.toLocaleString()}, activate to filter`);
        button.setAttribute('aria-pressed', String(group === picked));
        button.style.cssText = `display:block;min-width:${Math.round((value / top) * 100)}%;text-align:start`;
        chart.append(button);
      }
      if (data.groups.length > bars.length)
        chart.append(`${data.groups.length - bars.length} more groups not drawn. `);
      if (data.partial) chart.append('Totals of the rows loaded so far.');
    };
    const connect = () => {
      picked = undefined;
      bus = createViewBus(element, {
        aggregatesRequest: {
          groupBy: groupBy.value,
          measures: [{ field: 'salary', op: measure.value as 'sum' | 'count' }],
        },
      });
      bus.subscribe('view:aggregates', (value) => draw(value as Aggregates));
    };
    connect();
    for (const control of [groupBy, measure])
      control.addEventListener('change', () => {
        clear();
        connect();
      });
  },
});
