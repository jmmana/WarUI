import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A07-F17',
  title: 'Async bulk actions with progress, partial failure and undo',
  expected:
    'While Archive runs the bar shows progress; failed items stay selected, and a summary such as "197 archived, 3 failed" appears with an optional Undo.',
  controls: [
    choice('failureRate', 'Failure rate', '10', ['0', '10', '20']),
    choice('undoable', 'Undoable', 'on', ['on', 'off']),
    choice('latencyPerBatch', 'Latency per batch', '100', [
      '100',
      '500',
      '1000',
    ]),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.selectionMode = 'checkbox';
    element.selectionOptions = {
      defaultSelectedKeys: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
      bulkActions: [{ id: 'archive', label: 'Archive', doneLabel: 'archived' }],
      undoable: values.undoable === 'on',
      onUndo: (keys) => log(`undo ${keys.length}`),
      onBulkAction: async (_action, keys, context) => {
        const rate = Number(values.failureRate) / 100;
        const failed = keys.filter((_, index) => index / keys.length < rate);
        for (let step = 1; step <= 5; step++) {
          await new Promise((resolve) =>
            setTimeout(resolve, Number(values.latencyPerBatch)),
          );
          context.reportProgress(step / 5);
        }
        return { failed };
      },
    };
    element.data = Array.from({ length: 200 }, (_, id) => ({
      id,
      name: `Record ${id + 1}`,
    }));
  },
});
