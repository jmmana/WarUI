import { dataviewExample } from '../../lib/data-view-example.js';

export default dataviewExample({
  id: 'DATA-A11-F12',
  title: 'Data-driven conditional styling',
  expected:
    'Overdue rows get a class and a token map. Only rows whose item changed re-evaluate. refreshStyles forces re-evaluation. Meaning is never colour alone.',
  controls: [],
  attributes: () => [['layout', 'list']],
  setup(element, _values, log, button) {
    element.keyField = 'id';
    element.theme = {
      rowStyle: (item) =>
        Number(item.balance) < 0
          ? { classes: 'overdue', tokens: { 'row-marker': '"overdue"' } }
          : undefined,
    };
    element.data = Array.from({ length: 8 }, (_, id) => ({
      id,
      name: `Account ${id}`,
      balance: id % 3 === 0 ? -10 : 25,
    }));
    button('refreshStyles', () => {
      element.refreshStyles();
      log('refreshed');
    });
  },
});
