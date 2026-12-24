import { dataviewExample } from '../../lib/data-view-example.js';
import { check, choice } from '../../lib/element-example.js';
import { products } from '../../lib/data-view-demo.js';

export default dataviewExample({
  id: 'DATA-A14-F11',
  title: 'Deterministic test mode',
  expected:
    "With testMode on, expansion is instant, data-wdv-settled becomes 'true' after updates and dates read the same everywhere; off, rows animate and the list settles after they finish.",
  controls: [
    check('testMode', 'testMode on', true),
    choice('locale', 'Fixed locale', 'en-US', ['en-US', 'de-DE', 'es-CO']),
    check('indicator', 'Show settled indicator', true),
  ],
  attributes: (values) => [
    ['test-mode', values.testMode ? 'true' : ''],
    ['locale', String(values.locale)],
    ['transition', 'fade'],
  ],
  setup(element, values, log, button) {
    element.keyField = 'id';
    element.testMode = Boolean(values.testMode);
    element.groupBy = 'group';
    element.groupOptions = { collapsible: true };
    element.data = products(60).map((item) => ({
      ...item,
      group: `Shelf ${(item.id % 3) + 1}`,
      due: `2026-03-${String((item.id % 28) + 1).padStart(2, '0')}T23:30:00Z`,
    }));
    element.itemTemplate = (item, _index, context) =>
      `${String(item.name)}, due ${context.format.date(item.due)}`;
    if (values.indicator)
      element.onSettled = ({ error }) =>
        log(error ? 'Settled with an error' : 'Settled');
    button('Collapse all', () => {
      log('Working');
      element.collapseAll();
    });
    button('Expand all', () => {
      log('Working');
      element.expandAll();
    });
  },
});
