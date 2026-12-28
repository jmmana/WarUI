import { dataviewExample } from '../../lib/data-view-example.js';
import { check, choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A06-F09',
  title: 'Horizontal cell virtualization for wide tables',
  expected:
    'Horizontal scrolling renders only the visible columns while the pinned columns stay fixed. The readout counts the cells drawn. The button turns column virtualization off and on in the same table.',
  controls: [
    choice('columns', 'Columns', '500', ['50', '500', '2000']),
    choice('overscan', 'Column overscan', '2', ['0', '2', '6']),
    choice('pinned', 'Pinned columns', '1', ['0', '1', '3']),
    check('virtual', 'Column virtualization', true),
  ],
  attributes: () => [['layout', 'table']],
  setup(element, values, log, button) {
    const count = Number(values.columns);
    element.keyField = 'id';
    let isVirtual = Boolean(values.virtual);
    const setColumns = () => {
      element.virtualization = {
        enabled: true,
        itemHeight: 32,
        columns: isVirtual,
        columnOverscan: Number(values.overscan),
      };
    };
    setColumns();
    const countCells = () =>
      requestAnimationFrame(() => {
        const cells = element.shadowRoot?.querySelectorAll('[role="gridcell"]');
        log(`${cells?.length ?? 0} cells drawn, column virtualization ${isVirtual ? 'on' : 'off'}`);
      });
    element.addEventListener('scroll', countCells, { passive: true });
    button('Toggle column virtualization', () => {
      isVirtual = !isVirtual;
      setColumns();
      void element.updateComplete.then(countCells);
    });
    button('Count cells', countCells);
    element.rowColumns = Array.from({ length: count }, (_, i) => ({
      field: i === 0 ? 'id' : `f${i}`,
      header: i === 0 ? 'ID' : `Feature ${i}`,
      width: '120px',
      ...(i < Number(values.pinned) ? { pinned: true } : {}),
    }));
    element.data = Array.from({ length: 1000 }, (_, id) => ({
      id,
      ...Object.fromEntries(
        Array.from({ length: count - 1 }, (_, i) => [`f${i + 1}`, id * (i + 1)]),
      ),
    }));
  },
});
