import { CellChartList } from '@warlockcode/warui';
import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A24-F23',
  title: 'Virtualized grid cell charts at scale',
  description:
    'CellChartList draws mini charts only for visible rows, recycling its cells.',
  expectedBehavior:
    'Scrolling 20,000 rows stays responsive; the render count grows only with the newly visible rows.',
  code: "  new CellChartList({ rowCount: 20000, rowHeight: 28, height: 280, params: { renderer: 'canvas', lazy: true, recycle: true } })",
  props: {
    setup(_chart: HTMLElement, target: HTMLElement) {
      const doc = target.ownerDocument;
      const counter = doc.createElement('p');
      const list = new CellChartList({
        rowCount: 20000,
        rowHeight: 28,
        height: 280,
        values: (row: number) => [
          row % 7,
          (row * 3) % 11,
          row % 13,
          (row * 5) % 9,
        ],
        params: { renderer: 'canvas', lazy: true, recycle: true },
        onCellChartRender: ({ renderCount }: { renderCount: number }) => {
          counter.textContent = `Charts drawn: ${renderCount}`;
        },
      });
      target.append(counter, list.element);
    },
  },
});
